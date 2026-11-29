const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { Staff, Student, User } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Extracts JWT from Authorization Bearer header or HTTP-only cookie.
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.token) {
    return req.cookies.token;
  }
  return null;
}

/**
 * Verifies JWT, loads active user, and attaches req.user (plus req.studentProfile / req.staffProfile).
 */
const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required. Please log in.', 401);
  }

  if (!env.jwtSecret) {
    throw new AppError('Server JWT configuration is missing.', 500);
  }

  const decoded = jwt.verify(token, env.jwtSecret);
  const user = await User.findById(decoded.id);

  if (!user) {
    throw new AppError('User account no longer exists.', 401);
  }

  if (!user.isActive) {
    throw new AppError('User account is deactivated. Contact administrator.', 403);
  }

  req.user = user;

  if (user.role === 'student') {
    req.studentProfile = await Student.findOne({ user: user._id }).lean();
  } else if (user.role === 'staff') {
    req.staffProfile = await Staff.findOne({ user: user._id }).lean();
  }

  next();
});

/**
 * Restricts route access to users matching one of the allowed roles.
 * @param {...('student'|'staff'|'admin')} allowedRoles
 */
function authorize(...allowedRoles) {
  return function roleGuard(req, res, next) {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied for role '${req.user.role}'. Required: ${allowedRoles.join(', ')}`,
          403
        )
      );
    }
    return next();
  };
}

/**
 * Optional auth middleware for bootstrap registration (attaches req.user if a valid token is present).
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token || !env.jwtSecret) {
    return next();
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    const user = await User.findById(decoded.id);
    if (user && user.isActive) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens; route handler enforces rules
  }
  return next();
});

module.exports = {
  protect,
  authorize,
  optionalAuth,
};
