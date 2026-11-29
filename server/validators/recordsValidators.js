const { body } = require('express-validator');
const { ATTENDANCE_STATUSES } = require('../models/Attendance');
const { EXAM_TYPES } = require('../models/Marks');

const createAttendanceValidator = [
  body('subject').isMongoId().withMessage('Valid subject ID is required'),
  body('staff').optional().isMongoId().withMessage('Valid staff ID is required'),
  body('class').optional({ values: 'null' }).isMongoId().withMessage('Valid class ID is required'),
  body('date').isISO8601().withMessage('Valid ISO date is required'),
  body('session')
    .trim()
    .notEmpty()
    .withMessage('Session label is required')
    .isLength({ max: 40 }),
  // Supports either bulk `entries` array or single `student` + `status`
  body().custom((payload) => {
    const hasEntries = Array.isArray(payload.entries) && payload.entries.length > 0;
    const hasSingle = Boolean(payload.student && payload.status);
    if (!hasEntries && !hasSingle) {
      throw new Error('Provide either entries[] or student and status');
    }
    return true;
  }),
  body('student').optional().isMongoId().withMessage('Valid student ID is required'),
  body('status')
    .optional()
    .isIn(ATTENDANCE_STATUSES)
    .withMessage(`Status must be one of: ${ATTENDANCE_STATUSES.join(', ')}`),
  body('entries.*.studentId')
    .optional()
    .isMongoId()
    .withMessage('Each entry requires a valid studentId'),
  body('entries.*.status')
    .optional()
    .isIn(ATTENDANCE_STATUSES)
    .withMessage(`Each entry status must be one of: ${ATTENDANCE_STATUSES.join(', ')}`),
];

const updateAttendanceValidator = [
  body('status')
    .optional()
    .isIn(ATTENDANCE_STATUSES)
    .withMessage(`Status must be one of: ${ATTENDANCE_STATUSES.join(', ')}`),
  body('session').optional().trim().notEmpty(),
  body('remarks').optional().trim().isLength({ max: 250 }),
];

const createMarksValidator = [
  body('subject').isMongoId().withMessage('Valid subject ID is required'),
  body('examinationType')
    .trim()
    .isIn(EXAM_TYPES)
    .withMessage(`examinationType must be one of: ${EXAM_TYPES.join(', ')}`),
  body('maxMarks')
    .isFloat({ min: 1 })
    .withMessage('maxMarks must be at least 1'),
  body().custom((payload) => {
    const hasEntries = Array.isArray(payload.entries) && payload.entries.length > 0;
    const hasSingle =
      Boolean(payload.student) && payload.marksObtained !== undefined;
    if (!hasEntries && !hasSingle) {
      throw new Error('Provide either entries[] or student and marksObtained');
    }
    return true;
  }),
  body('student').optional().isMongoId().withMessage('Valid student ID is required'),
  body('marksObtained')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('marksObtained must be non-negative'),
  body('entries.*.studentId')
    .optional()
    .isMongoId()
    .withMessage('Each entry requires a valid studentId'),
  body('entries.*.marksObtained')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Each entry marksObtained must be non-negative'),
];

const updateMarksValidator = [
  body('marksObtained')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('marksObtained must be non-negative'),
  body('maxMarks')
    .optional()
    .isFloat({ min: 1 })
    .withMessage('maxMarks must be at least 1'),
  body('examinationType')
    .optional()
    .trim()
    .isIn(EXAM_TYPES)
    .withMessage(`examinationType must be one of: ${EXAM_TYPES.join(', ')}`),
  body('remarks').optional().trim().isLength({ max: 250 }),
];

module.exports = {
  createAttendanceValidator,
  updateAttendanceValidator,
  createMarksValidator,
  updateMarksValidator,
};
