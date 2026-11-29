const { body } = require('express-validator');

const departmentValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Department name is required')
    .isLength({ max: 120 })
    .withMessage('Department name cannot exceed 120 characters'),
  body('code')
    .trim()
    .notEmpty()
    .withMessage('Department code is required')
    .isLength({ max: 16 })
    .withMessage('Department code cannot exceed 16 characters'),
  body('hod')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Valid HOD staff ID is required'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const updateDepartmentValidator = [
  body('name').optional().trim().notEmpty().withMessage('Department name cannot be empty'),
  body('code').optional().trim().notEmpty().withMessage('Department code cannot be empty'),
  body('hod').optional({ values: 'null' }).isMongoId().withMessage('Valid HOD staff ID is required'),
  body('description').optional().trim().isLength({ max: 500 }),
  body('isActive').optional().isBoolean(),
];

const subjectValidator = [
  body('subjectName')
    .trim()
    .notEmpty()
    .withMessage('Subject name is required')
    .isLength({ max: 150 }),
  body('subjectCode')
    .trim()
    .notEmpty()
    .withMessage('Subject code is required')
    .isLength({ max: 24 }),
  body('department').isMongoId().withMessage('Valid department ID is required'),
  body('semester')
    .isInt({ min: 1, max: 12 })
    .withMessage('Semester must be between 1 and 12'),
  body('credits')
    .isFloat({ min: 0, max: 10 })
    .withMessage('Credits must be between 0 and 10'),
  body('isActive').optional().isBoolean(),
];

const updateSubjectValidator = [
  body('subjectName').optional().trim().notEmpty().withMessage('Subject name cannot be empty'),
  body('subjectCode').optional().trim().notEmpty().withMessage('Subject code cannot be empty'),
  body('department').optional().isMongoId().withMessage('Valid department ID is required'),
  body('semester').optional().isInt({ min: 1, max: 12 }),
  body('credits').optional().isFloat({ min: 0, max: 10 }),
  body('isActive').optional().isBoolean(),
];

const classValidator = [
  body('department').isMongoId().withMessage('Valid department ID is required'),
  body('year').isInt({ min: 1, max: 6 }).withMessage('Year must be between 1 and 6'),
  body('semester').isInt({ min: 1, max: 12 }).withMessage('Semester must be between 1 and 12'),
  body('section').trim().notEmpty().withMessage('Section is required').isLength({ max: 10 }),
  body('batch').trim().notEmpty().withMessage('Batch is required').isLength({ max: 20 }),
  body('academicYear')
    .trim()
    .notEmpty()
    .withMessage('Academic year is required')
    .isLength({ max: 20 }),
  body('classAdvisor')
    .optional({ values: 'falsy' })
    .isMongoId()
    .withMessage('Valid class advisor staff ID is required'),
  body('isActive').optional().isBoolean(),
];

const updateClassValidator = [
  body('department').optional().isMongoId().withMessage('Valid department ID is required'),
  body('year').optional().isInt({ min: 1, max: 6 }),
  body('semester').optional().isInt({ min: 1, max: 12 }),
  body('section').optional().trim().notEmpty(),
  body('batch').optional().trim().notEmpty(),
  body('academicYear').optional().trim().notEmpty(),
  body('classAdvisor').optional({ values: 'null' }).isMongoId(),
  body('isActive').optional().isBoolean(),
];

module.exports = {
  departmentValidator,
  updateDepartmentValidator,
  subjectValidator,
  updateSubjectValidator,
  classValidator,
  updateClassValidator,
};
