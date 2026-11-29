const express = require('express');
const {
  createStudent,
  deleteStudent,
  getDashboard,
  getStudentById,
  listStudents,
  updateStudent,
} = require('../controllers/studentController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { mongoIdParam, paginationQuery } = require('../validators/commonValidators');
const {
  createStudentValidator,
  updateStudentValidator,
} = require('../validators/studentValidators');

const router = express.Router();

router.use(protect);

router.get('/dashboard', authorize('student', 'staff', 'admin'), getDashboard);
router.get('/', authorize('admin', 'staff'), paginationQuery, validateRequest, listStudents);
router.get(
  '/:id',
  authorize('admin', 'staff', 'student'),
  mongoIdParam('id', 'student ID'),
  validateRequest,
  getStudentById
);
router.post('/', authorize('admin'), createStudentValidator, validateRequest, createStudent);
router.put(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'student ID'),
  updateStudentValidator,
  validateRequest,
  updateStudent
);
router.delete(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'student ID'),
  validateRequest,
  deleteStudent
);

module.exports = router;
