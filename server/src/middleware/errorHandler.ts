import { Request, Response, NextFunction } from 'express';
import ApiError from '../utils/ApiError';
import { env } from '../config/env';

interface MongooseValidationError extends Error {
  errors: Record<string, { message: string }>;
}

interface MongoDuplicateKeyError extends Error {
  code: number;
  keyValue: Record<string, unknown>;
}

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction): void => {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  _next: NextFunction
): void => {
  let error = err;

  if (err.name === 'ValidationError') {
    const validationErr = err as MongooseValidationError;
    const messages = Object.values(validationErr.errors).map((e) => e.message);
    error = ApiError.badRequest('Validation failed', messages);
  } else if ((err as MongoDuplicateKeyError).code === 11000) {
    const dupErr = err as MongoDuplicateKeyError;
    const field = Object.keys(dupErr.keyValue)[0];
    error = ApiError.conflict(`${field} already exists`);
  } else if (err.name === 'CastError') {
    error = ApiError.badRequest('Invalid resource ID format');
  } else if (err.name === 'JsonWebTokenError') {
    error = ApiError.unauthorized('Invalid token');
  } else if (err.name === 'TokenExpiredError') {
    error = ApiError.unauthorized('Token expired');
  } else if (!(error instanceof ApiError)) {
    error = ApiError.internal(err.message || 'Something went wrong');
  }

  const apiError = error as ApiError;
  const statusCode = apiError.statusCode || 500;

  if (env.NODE_ENV === 'development') {
    console.error('[Error]', err);
  }

  res.status(statusCode).json({
    success: false,
    message: apiError.message,
    errors: apiError.errors || undefined,
    stack: env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};
