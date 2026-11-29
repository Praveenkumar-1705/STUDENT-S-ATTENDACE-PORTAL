const express = require('express');
const {
  changePassword,
  getMe,
  login,
  logout,
  register,
} = require('../controllers/authController');
const { optionalAuth, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  changePasswordValidator,
  loginValidator,
  registerValidator,
} = require('../validators/authValidators');

const router = express.Router();

router.post('/register', optionalAuth, registerValidator, validateRequest, register);
router.post('/login', loginValidator, validateRequest, login);
router.post('/logout', logout);
router.get('/me', protect, getMe);
router.patch(
  '/change-password',
  protect,
  changePasswordValidator,
  validateRequest,
  changePassword
);

module.exports = router;
