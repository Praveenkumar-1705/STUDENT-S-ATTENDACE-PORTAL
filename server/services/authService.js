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
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

function sanitizeUser(userDoc) {
  const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
  delete obj.password;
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
 * Registers a user. Only an authenticated admin may create accounts once an initial admin exists.
 */
async function registerAccount({ name, email, password, role = 'student' }, actorUser) {
  const adminCount = await User.countDocuments({ role: 'admin' });
  const isBootstrapAdmin = adminCount === 0 && role === 'admin';

  if (!isBootstrapAdmin) {
    if (!actorUser || actorUser.role !== 'admin') {
      throw new AppError(
        'Only administrators can register new portal accounts.',
        403
      );
    }
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
  });

  const token = signAccessToken(user);
  return {
    user: sanitizeUser(user),
    token,
  };
}

async function authenticateCredentials({ email, password }) {
  const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select('+password');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated. Contact administrator.', 403);
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signAccessToken(user);
  const profile = await getRoleProfile(user);

  return {
    user: sanitizeUser(user),
    profile,
    token,
  };
}

module.exports = {
  signAccessToken,
  getCookieOptions,
  sanitizeUser,
  getRoleProfile,
  registerAccount,
  authenticateCredentials,
};
