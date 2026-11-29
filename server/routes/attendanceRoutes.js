const express = require('express');
const {
  deleteAttendance,
  getMyAttendanceSummary,
  getStudentSummary,
  listAttendance,
  recordAttendance,
  updateAttendance,
} = require('../controllers/attendanceController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { mongoIdParam, paginationQuery } = require('../validators/commonValidators');
const {
  createAttendanceValidator,
  updateAttendanceValidator,
} = require('../validators/recordsValidators');

const router = express.Router();

router.use(protect);

router.get('/summary/me', authorize('student'), getMyAttendanceSummary);
router.get(
  '/summary/:studentId',
  authorize('student', 'staff', 'admin'),
  mongoIdParam('studentId', 'student ID'),
  validateRequest,
  getStudentSummary
);
router.get('/', authorize('student', 'staff', 'admin'), paginationQuery, validateRequest, listAttendance);
router.post('/', authorize('staff', 'admin'), createAttendanceValidator, validateRequest, recordAttendance);
router.put(
  '/:id',
  authorize('staff', 'admin'),
  mongoIdParam('id', 'attendance ID'),
  updateAttendanceValidator,
  validateRequest,
  updateAttendance
);
router.delete(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'attendance ID'),
  validateRequest,
  deleteAttendance
);

module.exports = router;
