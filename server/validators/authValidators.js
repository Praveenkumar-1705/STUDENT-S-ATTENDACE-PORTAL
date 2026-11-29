const { body, param } = require('express-validator');

const registerValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['student', 'staff', 'admin'])
    .withMessage('Role must be student, staff, or admin'),
];

const loginValidator = [
  body().custom((payload) => {
    const idValue = payload.identifier || payload.email;
    if (!idValue || typeof idValue !== 'string' || !idValue.trim()) {
      throw new Error('College email, roll number, or employee ID is required');
    }
    return true;
  }),
  body('password').notEmpty().withMessage('Password is required'),
];

const changePasswordValidator = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6, max: 128 })
    .withMessage('New password must be at least 6 characters'),
];

const forgotPasswordValidator = [
  body().custom((payload) => {
    const idValue = payload.identifier || payload.email;
    if (!idValue || typeof idValue !== 'string' || !idValue.trim()) {
      throw new Error('College email, roll number, or employee ID is required');
    }
    return true;
  }),
];

const resetPasswordValidator = [
  param('token')
    .trim()
    .isLength({ min: 32, max: 128 })
    .withMessage('Valid password reset token is required'),
  body('newPassword')
    .isLength({ min: 6, max: 128 })
    .withMessage('New password must be at least 6 characters'),
];

const updateProfileValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
];

module.exports = {
  registerValidator,
  loginValidator,
  changePasswordValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  updateProfileValidator,
};
