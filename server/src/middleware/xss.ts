import { Request, Response, NextFunction } from 'express';

/**
 * Defense-in-depth XSS sanitization.
 *
 * express-validator's `.escape()` already HTML-entity-escapes specific
 * fields on the routes that declare it (contact form, quote form, etc).
 * This middleware adds a second, blanket layer that strips the most
 * dangerous raw HTML constructs (script tags, inline event handlers,
 * javascript: URIs) from ALL incoming string fields — including ones
 * on routes (like Settings) that don't have per-field escaping — before
 * they ever reach a controller or get persisted to MongoDB.
 *
 * This intentionally does not attempt to be a full HTML sanitizer; it
 * targets the patterns that turn stored text into executable script
 * when later rendered as HTML (e.g. in admin-dashboard tables or
 * server-rendered pages).
 */

const SCRIPT_TAG = /<script[\s\S]*?>[\s\S]*?<\/script>/gi;
const EVENT_HANDLER_ATTR = /\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const JAVASCRIPT_URI = /javascript:/gi;
const IFRAME_TAG = /<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi;

const sanitizeString = (value: string): string =>
  value
    .replace(SCRIPT_TAG, '')
    .replace(IFRAME_TAG, '')
    .replace(EVENT_HANDLER_ATTR, '')
    .replace(JAVASCRIPT_URI, '');

const deepSanitize = (input: unknown): unknown => {
  if (typeof input === 'string') {
    return sanitizeString(input);
  }
  if (Array.isArray(input)) {
    return input.map(deepSanitize);
  }
  if (input && typeof input === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(input as Record<string, unknown>)) {
      out[key] = deepSanitize(value);
    }
    return out;
  }
  return input;
};

export const xssSanitize = (req: Request, _res: Response, next: NextFunction): void => {
  if (req.body && typeof req.body === 'object') {
    req.body = deepSanitize(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = deepSanitize(req.query) as typeof req.query;
  }
  if (req.params && typeof req.params === 'object') {
    req.params = deepSanitize(req.params) as typeof req.params;
  }
  next();
};
