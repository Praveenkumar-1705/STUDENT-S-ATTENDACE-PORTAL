const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { Staff, Student, User } = require('../models');
const AppError = require('../utils/AppError');

function signAccessToken(user) {
  if (!env.jwtSecret) {
    throw new AppError('JWT_SECRET is not configured on the server.', 500);
  }
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn || '7d',
  });
}

function getCookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    sameSite: isProd ? 'strict' : 'lax',
    secure: isProd,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function getClearCookieOptions() {
  const { maxAge: _maxAge, ...clearOpts } = getCookieOptions();
  return clearOpts;
}

function sanitizeUser(userDoc) {
  const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
  delete obj.passwordChangedAt;
  delete obj.passwordResetTokenHash;
  delete obj.passwordResetExpiresAt;
  return obj;
}

async function getRoleProfile(user) {
  if (user.role === 'student') {
    return Student.findOne({ user: user._id })
      .populate('department', 'name code')
      .populate('class', 'year semester section batch academicYear')
      .lean();
  }
  if (user.role === 'staff') {
    return Staff.findOne({ user: user._id })
      .populate('department', 'name code')
      .lean();
  }
  return null;
}

/**
 * Resolves a User document (with password hash) by email, rollNumber, or employeeId.
 */
async function resolveUserByIdentifier(identifier) {
  const trimmed = String(identifier || '').trim();
  if (!trimmed) return null;

  if (trimmed.includes('@')) {
    return User.findOne({ email: trimmed.toLowerCase() }).select('+password');
  }

  const upper = trimmed.toUpperCase();
  const [student, staff] = await Promise.all([
    Student.findOne({ rollNumber: upper }).select('user').lean(),
    Staff.findOne({ employeeId: upper }).select('user').lean(),
  ]);

  const linkedUserId = student?.user || staff?.user;
  if (!linkedUserId) return null;

  return User.findById(linkedUserId).select('+password');
}

/**
 * Admin-only user account creation.
 */
async function registerAccount({ name, email, password, role = 'student' }) {
  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  return sanitizeUser(user);
}

/**
 * Authenticates a user by email or student rollNumber / staff employeeId.
 * Role is always read from the database record, never from client input.
 */
async function authenticateCredentials({ identifier, email, password }) {
  const user = await resolveUserByIdentifier(identifier || email);
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated. Contact administrator.', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  const token = signAccessToken(user);
  const profile = await getRoleProfile(user);

  return {
    user: sanitizeUser(user),
    profile,
    token,
  };
}

/**
 * Generates a single-use expiring password reset token for an active user.
 */
async function requestPasswordReset(identifier) {
  const user = await resolveUserByIdentifier(identifier);
  if (!user || !user.isActive) {
    return { issued: false };
  }

  const rawToken = user.createPasswordResetToken(15);
  await user.save({ validateBeforeSave: false });

  return {
    issued: true,
    userId: user._id,
    email: user.email,
    rawToken,
  };
}

/**
 * Verifies a single-use reset token, updates the password, and invalidates prior sessions.
 */
async function resetPasswordWithToken({ rawToken, newPassword }) {
  const tokenHash = crypto
    .createHash('sha256')
    .update(String(rawToken || ''))
    .digest('hex');

  const user = await User.findOne({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: { $gt: new Date() },
    isActive: true,
  }).select('+passwordResetTokenHash +passwordResetExpiresAt');

  if (!user) {
    throw new AppError('Invalid or expired password reset token.', 400);
  }

  user.password = newPassword;
  user.passwordResetTokenHash = null;
  user.passwordResetExpiresAt = null;
  await user.save();

  return sanitizeUser(user);
}

module.exports = {
  signAccessToken,
  getCookieOptions,
  getClearCookieOptions,
  sanitizeUser,
  getRoleProfile,
  registerAccount,
  authenticateCredentials,
  requestPasswordReset,
  resetPasswordWithToken,
};
