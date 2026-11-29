const { body } = require('express-validator');

const createStaffValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Staff name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid staff email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be at least 6 characters'),
  body('employeeId')
    .trim()
    .notEmpty()
    .withMessage('Employee ID is required')
    .isLength({ max: 30 })
    .withMessage('Employee ID cannot exceed 30 characters'),
  body('department')
    .isMongoId()
    .withMessage('Valid department ID is required'),
  body('designation')
    .trim()
    .notEmpty()
    .withMessage('Designation is required')
    .isLength({ max: 80 })
    .withMessage('Designation cannot exceed 80 characters'),
];

const updateStaffValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
  body('employeeId')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Employee ID cannot be empty'),
  body('department')
    .optional()
    .isMongoId()
    .withMessage('Valid department ID is required'),
  body('designation')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Designation cannot be empty'),
];

const staffAssignmentValidator = [
  body('staff').isMongoId().withMessage('Valid staff ID is required'),
  body('subject').isMongoId().withMessage('Valid subject ID is required'),
  body('class').isMongoId().withMessage('Valid class ID is required'),
  body('academicYear')
    .trim()
    .notEmpty()
    .withMessage('Academic year is required')
    .isLength({ max: 20 })
    .withMessage('Academic year cannot exceed 20 characters'),
  body('setAsClassAdvisor')
    .optional()
    .isBoolean()
    .withMessage('setAsClassAdvisor must be a boolean'),
];

module.exports = {
  createStaffValidator,
  updateStaffValidator,
  staffAssignmentValidator,
};
