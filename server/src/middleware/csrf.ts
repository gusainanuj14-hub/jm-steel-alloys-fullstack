import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import ApiError from '../utils/ApiError';
import { env } from '../config/env';

/**
 * CSRF protection using the double-submit-cookie pattern.
 *
 * Most of this API's protected routes are authenticated with a Bearer
 * access token (read from the Authorization header), which is NOT
 * vulnerable to CSRF since browsers don't auto-attach custom headers
 * cross-site. The one place this app relies on an auto-sent cookie is
 * the httpOnly `refreshToken` cookie used by POST /api/auth/refresh.
 *
 * To protect that flow (and any other cookie-based state change), we:
 *  1. Issue a non-httpOnly `csrfToken` cookie the client can read.
 *  2. Require the SAME value to be echoed back in the `x-csrf-token`
 *     header on any mutating request that relies on cookie auth.
 *
 * A request is only checked if it actually carries the refreshToken
 * cookie — Bearer-token requests (the normal admin dashboard flow)
 * pass straight through untouched.
 */

const CSRF_COOKIE_NAME = 'csrfToken';
const CSRF_HEADER_NAME = 'x-csrf-token';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export const issueCsrfToken = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.cookies?.[CSRF_COOKIE_NAME]) {
    const token = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE_NAME, token, {
      httpOnly: false, // must be readable by client JS to echo back in the header
      secure: env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
    });
  }
  next();
};

export const verifyCsrfToken = (req: Request, _res: Response, next: NextFunction): void => {
  // Only relevant for requests authenticating via the refresh-token cookie.
  const usesCookieAuth = Boolean(req.cookies?.refreshToken);
  if (SAFE_METHODS.has(req.method) || !usesCookieAuth) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.headers[CSRF_HEADER_NAME] as string | undefined;

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    return next(ApiError.forbidden('Invalid or missing CSRF token'));
  }

  next();
};
