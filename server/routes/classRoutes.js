const express = require('express');
const classController = require('../controllers/classController');
const {
  createAssignment,
  deleteAssignment,
  listAssignments,
} = require('../controllers/staffAssignmentController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  classValidator,
  updateClassValidator,
} = require('../validators/academicValidators');
const { mongoIdParam, paginationQuery } = require('../validators/commonValidators');
const { staffAssignmentValidator } = require('../validators/staffValidators');

const router = express.Router();

router.use(protect);

router.get('/assignments', authorize('admin', 'staff'), paginationQuery, validateRequest, listAssignments);
router.post('/assignments', authorize('admin'), staffAssignmentValidator, validateRequest, createAssignment);
router.delete(
  '/assignments/:id',
  authorize('admin'),
  mongoIdParam('id', 'assignment ID'),
  validateRequest,
  deleteAssignment
);

router.get('/', paginationQuery, validateRequest, classController.list);
router.get('/:id', mongoIdParam('id', 'class ID'), validateRequest, classController.getById);
router.get(
  '/:id/students',
  authorize('admin', 'staff'),
  mongoIdParam('id', 'class ID'),
  paginationQuery,
  validateRequest,
  classController.getClassStudents
);
router.post('/', authorize('admin'), classValidator, validateRequest, classController.create);
router.put(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'class ID'),
  updateClassValidator,
  validateRequest,
  classController.update
);
router.delete(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'class ID'),
  validateRequest,
  classController.remove
);

module.exports = router;
