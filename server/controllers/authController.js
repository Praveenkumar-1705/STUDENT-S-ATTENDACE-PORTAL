const { User } = require('../models');
const {
  authenticateCredentials,
  getCookieOptions,
  getRoleProfile,
  registerAccount,
  sanitizeUser,
} = require('../services/authService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const { user, token } = await registerAccount(
    { name, email, password, role },
    req.user
  );

  res.cookie('token', token, getCookieOptions());

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Account registered successfully',
    data: { user, token },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, profile, token } = await authenticateCredentials({ email, password });

  res.cookie('token', token, getCookieOptions());

  return sendSuccess(res, {
    message: 'Login successful',
    data: { user, profile, token },
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
  });

  return sendSuccess(res, {
    message: 'Logged out successfully',
    data: null,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const profile = await getRoleProfile(req.user);

  return sendSuccess(res, {
    message: 'Authenticated user profile fetched',
    data: {
      user: sanitizeUser(req.user),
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

  return sendSuccess(res, {
    message: 'Password updated successfully',
    data: null,
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
  changePassword,
};
