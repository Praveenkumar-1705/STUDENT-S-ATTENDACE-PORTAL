const express = require('express');
const {
  changePassword,
  forgotPassword,
  getCsrfToken,
  getMe,
  login,
  logout,
  register,
  resetPassword,
  updateMe,
} = require('../controllers/authController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { loginLimiter } = require('../middleware/rateLimiter');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  changePasswordValidator,
  forgotPasswordValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator,
  updateProfileValidator,
} = require('../validators/authValidators');

const router = express.Router();

router.get('/csrf-token', getCsrfToken);
router.post(
  '/register',
  protect,
  authorize('admin'),
  registerValidator,
  validateRequest,
  register
);
router.post('/login', loginLimiter, loginValidator, validateRequest, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.patch('/me', protect, updateProfileValidator, validateRequest, updateMe);
router.patch(
  '/change-password',
  protect,
  changePasswordValidator,
  validateRequest,
  changePassword
);
router.post(
  '/forgot-password',
  loginLimiter,
  forgotPasswordValidator,
  validateRequest,
  forgotPassword
);
router.post(
  '/reset-password/:token',
  loginLimiter,
  resetPasswordValidator,
  validateRequest,
  resetPassword
);

module.exports = router;
