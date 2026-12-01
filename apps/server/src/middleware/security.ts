import { Request, Response, NextFunction } from 'express';

/**
 * Resolves JWT secret consistently across auth middlewares and routes.
 * Fails loudly in production if left unset or equal to weak placeholder values.
 */
export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret === 'secret' || secret.length < 16) {
      throw new Error(
        'FATAL: JWT_SECRET must be configured with at least 16 characters in production'
      );
    }
    return secret;
  }
  return secret || 'dev-only-jwt-secret-change-me';
}

/**
 * Returns the current calendar day key (YYYY-MM-DD) in Asia/Tashkent timezone
 * so daily login sessions expire at the start of the next day.
 */
export function getDailySessionKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/**
 * Escapes HTML special characters to prevent HTML injection in Telegram messages.
 */
export function escapeHtml(input: unknown): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Validates allowed upload file extensions and MIME types.
 */
export const ALLOWED_IMAGE_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

export function isAllowedImageUpload(filename: string, mimetype: string): boolean {
  const ext = (filename.match(/\.[^.]+$/)?.[0] || '').toLowerCase();
  const allowedMime =
    mimetype === 'image/jpeg' ||
    mimetype === 'image/png' ||
    mimetype === 'image/webp' ||
    mimetype === 'image/gif';
  return Boolean(allowedMime && ALLOWED_IMAGE_EXTS.has(ext));
}

/**
 * Applies defensive HTTP security headers without external runtime dependencies.
 */
export function securityHeaders(req: Request, res: Response, next: NextFunction): void {
  res.removeHeader('X-Powered-By');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-site');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

interface RateLimitOptions {
  windowMs: number;
  max: number;
  message?: string;
}

/**
 * In-memory fixed-window rate limiter keyed by client IP.
 * Bypassed during Jest runs unless FORCE_RATE_LIMIT=true so automated tests stay deterministic.
 */
export function createRateLimiter({
  windowMs,
  max,
  message = 'Juda köp sörov yuborildi. Biroz kutib qayta urinib köring.',
}: RateLimitOptions) {
  const hits = new Map<string, { count: number; resetAt: number }>();

  // Periodically prune expired buckets to keep memory bounded in long-lived containers.
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [k, entry] of hits.entries()) {
      if (entry.resetAt <= now) hits.delete(k);
    }
  }, Math.max(windowMs, 60_000));
  if (typeof timer.unref === 'function') timer.unref();

  return (req: Request, res: Response, next: NextFunction): void => {
    if (process.env.NODE_ENV === 'test' && process.env.FORCE_RATE_LIMIT !== 'true') {
      next();
      return;
    }

    const key = req.ip || req.socket.remoteAddress || 'unknown';
    const now = Date.now();
    const current = hits.get(key);

    if (!current || current.resetAt <= now) {
      hits.set(key, { count: 1, resetAt: now + windowMs });
      res.setHeader('RateLimit-Limit', String(max));
      res.setHeader('RateLimit-Remaining', String(Math.max(0, max - 1)));
      next();
      return;
    }

    current.count += 1;
    const remaining = Math.max(0, max - current.count);
    res.setHeader('RateLimit-Limit', String(max));
    res.setHeader('RateLimit-Remaining', String(remaining));

    if (current.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({ error: message });
      return;
    }

    next();
  };
}
