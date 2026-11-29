const crypto = require('crypto');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const CSRF_EXEMPT_PATHS = new Set([
  '/api/auth/login',
  '/api/auth/forgot-password',
]);

function getCsrfCookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: false,
    sameSite: isProd ? 'strict' : 'lax',
    secure: isProd,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

/**
 * Generates and sets a double-submit CSRF cookie for browser SPA clients.
 */
function issueCsrfToken(res) {
  const csrfToken = crypto.randomBytes(24).toString('hex');
  res.cookie('csrfToken', csrfToken, getCsrfCookieOptions());
  return csrfToken;
}

function clearCsrfCookie(res) {
  const { maxAge: _maxAge, ...clearOpts } = getCsrfCookieOptions();
  res.clearCookie('csrfToken', clearOpts);
}

function timingSafeMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Double-submit CSRF verification for cookie-authenticated state-changing requests.
 */
function csrfProtection(req, res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  if (
    CSRF_EXEMPT_PATHS.has(req.path) ||
    req.path.startsWith('/api/auth/reset-password')
  ) {
    return next();
  }

  // Only enforce CSRF when cookie-based auth is used
  if (!req.cookies || !req.cookies.token) {
    return next();
  }

  const cookieToken = req.cookies.csrfToken;
  const headerToken = req.get('X-CSRF-Token');

  if (!cookieToken || !headerToken || !timingSafeMatch(cookieToken, headerToken)) {
    return next(new AppError('Invalid or missing CSRF token.', 403));
  }

  return next();
}

module.exports = {
  issueCsrfToken,
  clearCsrfCookie,
  csrfProtection,
};
