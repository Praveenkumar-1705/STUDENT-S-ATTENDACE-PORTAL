const { body } = require('express-validator');

const createStudentValidator = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Student name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid student email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6, max: 128 })
    .withMessage('Password must be at least 6 characters'),
  body('rollNumber')
    .trim()
    .notEmpty()
    .withMessage('Roll number is required')
    .isLength({ max: 30 })
    .withMessage('Roll number cannot exceed 30 characters'),
  body('department')
    .isMongoId()
    .withMessage('Valid department ID is required'),
  body('class')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Valid class ID is required'),
  body('year')
    .isInt({ min: 1, max: 6 })
    .withMessage('Year must be between 1 and 6'),
  body('section')
    .trim()
    .notEmpty()
    .withMessage('Section is required')
    .isLength({ max: 10 })
    .withMessage('Section cannot exceed 10 characters'),
  body('semester')
    .isInt({ min: 1, max: 12 })
    .withMessage('Semester must be between 1 and 12'),
  body('batch')
    .trim()
    .notEmpty()
    .withMessage('Batch is required')
    .isLength({ max: 20 })
    .withMessage('Batch cannot exceed 20 characters'),
];

const updateStudentValidator = [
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
  body('rollNumber')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Roll number cannot be empty'),
  body('department')
    .optional()
    .isMongoId()
    .withMessage('Valid department ID is required'),
  body('class')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Valid class ID is required'),
  body('year')
    .optional()
    .isInt({ min: 1, max: 6 })
    .withMessage('Year must be between 1 and 6'),
  body('section')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Section cannot be empty'),
  body('semester')
    .optional()
    .isInt({ min: 1, max: 12 })
    .withMessage('Semester must be between 1 and 12'),
  body('batch')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Batch cannot be empty'),
];

module.exports = {
  createStudentValidator,
  updateStudentValidator,
};
