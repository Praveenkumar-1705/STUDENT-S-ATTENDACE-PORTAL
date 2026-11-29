const express = require('express');
const {
  getDashboard,
  listUsers,
  updateUserStatus,
} = require('../controllers/adminController');
const {
  createAssignment,
  deleteAssignment,
  listAssignments,
} = require('../controllers/staffAssignmentController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { mongoIdParam, paginationQuery } = require('../validators/commonValidators');
const { staffAssignmentValidator } = require('../validators/staffValidators');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', paginationQuery, validateRequest, listUsers);
router.patch(
  '/users/:id/status',
  mongoIdParam('id', 'user ID'),
  validateRequest,
  updateUserStatus
);
router.get('/assignments', paginationQuery, validateRequest, listAssignments);
router.post('/assignments', staffAssignmentValidator, validateRequest, createAssignment);
router.delete(
  '/assignments/:id',
  mongoIdParam('id', 'assignment ID'),
  validateRequest,
  deleteAssignment
);

module.exports = router;
