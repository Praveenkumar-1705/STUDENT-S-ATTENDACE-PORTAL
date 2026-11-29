const express = require('express');
const {
  createAssignment,
  deleteAssignment,
  listAssignments,
} = require('../controllers/staffAssignmentController');
const {
  createStaff,
  deleteStaff,
  getDashboard,
  getReports,
  getStaffById,
  listStaff,
  updateStaff,
} = require('../controllers/staffController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { mongoIdParam, paginationQuery } = require('../validators/commonValidators');
const {
  createStaffValidator,
  staffAssignmentValidator,
  updateStaffValidator,
} = require('../validators/staffValidators');

const router = express.Router();

router.use(protect);

router.get('/dashboard', authorize('staff', 'admin'), getDashboard);
router.get('/reports', authorize('staff', 'admin'), getReports);
router.get('/assignments', authorize('staff', 'admin'), paginationQuery, validateRequest, listAssignments);
router.post('/assignments', authorize('admin'), staffAssignmentValidator, validateRequest, createAssignment);
router.delete(
  '/assignments/:id',
  authorize('admin'),
  mongoIdParam('id', 'assignment ID'),
  validateRequest,
  deleteAssignment
);

router.get('/', authorize('admin', 'staff'), paginationQuery, validateRequest, listStaff);
router.get(
  '/:id',
  authorize('admin', 'staff'),
  mongoIdParam('id', 'staff ID'),
  validateRequest,
  getStaffById
);
router.post('/', authorize('admin'), createStaffValidator, validateRequest, createStaff);
router.put(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'staff ID'),
  updateStaffValidator,
  validateRequest,
  updateStaff
);
router.delete(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'staff ID'),
  validateRequest,
  deleteStaff
);

module.exports = router;
