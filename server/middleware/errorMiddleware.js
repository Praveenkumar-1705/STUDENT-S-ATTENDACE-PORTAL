const env = require('../config/env');
const AppError = require('../utils/AppError');

/**
 * Handles unmatched API routes with a 404 AppError.
 */
function notFound(req, res, next) {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
}

/**
 * Translates Mongoose, MongoDB driver, and JWT errors into clean operational AppErrors.
 */
function normalizeError(err) {
  if (err instanceof AppError) {
    return err;
  }

  // Mongoose invalid ObjectId / cast failure
  if (err.name === 'CastError') {
    return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  // Mongoose schema validation failure
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message,
    }));
    const message = details[0]?.message || 'Validation failed';
    return new AppError(message, 400, details);
  }

  // MongoDB duplicate key error (E11000)
  if (err.code === 11000) {
    const fields = Object.keys(err.keyPattern || err.keyValue || {});
    const label = fields.length > 0 ? fields.join(', ') : 'record';
    return new AppError(`Duplicate value exists for: ${label}`, 409);
  }

  // JWT verification errors
  if (err.name === 'JsonWebTokenError') {
    return new AppError('Invalid authentication token', 401);
  }

  if (err.name === 'TokenExpiredError') {
    return new AppError('Authentication token has expired', 401);
  }

  return new AppError(
    err.message || 'Internal Server Error',
    err.statusCode || 500,
    err.errors || null
  );
}

/**
 * Global Express error-handling middleware.
 */
function errorHandler(err, req, res, _next) {
  const normalized = normalizeError(err);

  const response = {
    success: false,
    message: normalized.message,
  };

  if (normalized.errors) {
    response.errors = normalized.errors;
  }

  if (env.nodeEnv === 'development' && normalized.statusCode >= 500) {
    response.stack = err.stack;
  }

  res.status(normalized.statusCode).json(response);
}

module.exports = {
  notFound,
  errorHandler,
};
