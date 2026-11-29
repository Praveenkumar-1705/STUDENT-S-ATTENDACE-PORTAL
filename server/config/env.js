const dotenv = require('dotenv');

dotenv.config({ quiet: true });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

const rawClientUrls = process.env.CLIENT_URL || 'http://localhost:5173';
const allowedOrigins = rawClientUrls
  .split(',')
  .map((url) => url.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const cookieSameSite =
  process.env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');
const cookieSecure =
  process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === 'true'
    : isProd || cookieSameSite === 'none';

const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT) || 5000,
  clientUrl: allowedOrigins[0] || 'http://localhost:5173',
  allowedOrigins,
  cookieSameSite,
  cookieSecure,
  mongoUri: process.env.MONGO_URI || process.env.MONGODB_URI || '',
  mongoDbName: process.env.MONGO_DB_NAME || 'vignans_students_portal',
  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 100,
  loginRateLimitWindowMs:
    Number(process.env.LOGIN_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  loginRateLimitMax: Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10,
};

module.exports = env;
