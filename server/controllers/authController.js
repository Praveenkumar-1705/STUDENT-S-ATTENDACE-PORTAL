const env = require('../config/env');
const { clearCsrfCookie, issueCsrfToken } = require('../middleware/csrfMiddleware');
const { User } = require('../models');
const {
  authenticateCredentials,
  getClearCookieOptions,
  getCookieOptions,
  getRoleProfile,
  registerAccount,
  requestPasswordReset,
  resetPasswordWithToken,
  sanitizeUser,
} = require('../services/authService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const getCsrfToken = asyncHandler(async (req, res) => {
  const csrfToken = issueCsrfToken(res);
  return sendSuccess(res, {
    message: 'CSRF token issued',
    data: { csrfToken },
  });
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const user = await registerAccount({ name, email, password, role });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Account registered successfully',
    data: { user },
  });
});

const login = asyncHandler(async (req, res) => {
  // Never read or accept `role` from req.body
  const { identifier, email, password } = req.body;
  const { user, profile, token } = await authenticateCredentials({
    identifier,
    email,
    password,
  });

  res.cookie('token', token, getCookieOptions());
  const csrfToken = issueCsrfToken(res);

  return sendSuccess(res, {
    message: 'Login successful',
    data: { user, profile, token, csrfToken },
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', getClearCookieOptions());
  clearCsrfCookie(res);

  return sendSuccess(res, {
    message: 'Logged out successfully',
    data: null,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const profile = await getRoleProfile(req.user);
  const csrfToken = req.cookies?.csrfToken || issueCsrfToken(res);

  return sendSuccess(res, {
    message: 'Authenticated user profile fetched',
    data: {
      user: sanitizeUser(req.user),
      profile,
      csrfToken,
    },
  });
});

const updateMe = asyncHandler(async (req, res) => {
  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { name: req.body.name.trim() },
    { returnDocument: 'after', runValidators: true }
  );

  const profile = await getRoleProfile(updated);

  return sendSuccess(res, {
    message: 'Profile updated successfully',
    data: {
      user: sanitizeUser(updated),
      profile,
    },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw new AppError('Current password is incorrect', 401);
  }

  user.password = newPassword;
  await user.save();

  res.clearCookie('token', getClearCookieOptions());
  clearCsrfCookie(res);

  return sendSuccess(res, {
    message: 'Password updated successfully. Please log in again.',
    data: null,
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const identifier = req.body.identifier || req.body.email;
  const result = await requestPasswordReset(identifier);

  if (result.issued && env.nodeEnv === 'development') {
    console.info(`[Auth] Password reset requested for ${result.email}`);
  }

  return sendSuccess(res, {
    message:
      'If a matching active account exists, a single-use password reset token has been generated.',
    data: null,
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  await resetPasswordWithToken({
    rawToken: req.params.token,
    newPassword: req.body.newPassword,
  });

  res.clearCookie('token', getClearCookieOptions());
  clearCsrfCookie(res);

  return sendSuccess(res, {
    message: 'Password has been reset successfully. You may now log in.',
    data: null,
  });
});

module.exports = {
  getCsrfToken,
  register,
  login,
  logout,
  getMe,
  updateMe,
  changePassword,
  forgotPassword,
  resetPassword,
};
