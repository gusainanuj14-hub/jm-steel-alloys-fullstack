import { Request, Response, NextFunction } from 'express';
import ApiError from '../utils/ApiError';
import { verifyAccessToken, JwtPayload } from '../utils/jwt';
import Admin from '../models/Admin';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      admin?: JwtPayload;
    }
  }
}

export const protect = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    let token: string | undefined;

    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      throw ApiError.unauthorized('Not authorized, no token provided');
    }

    const decoded = verifyAccessToken(token);

    const admin = await Admin.findById(decoded.id);
    if (!admin) {
      throw ApiError.unauthorized('Admin account no longer exists');
    }

    req.admin = decoded;
    next();
  } catch (err) {
    next(ApiError.unauthorized('Not authorized, token invalid or expired'));
  }
};

export const restrictTo = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      return next(ApiError.forbidden('You do not have permission to perform this action'));
    }
    next();
  };
};
