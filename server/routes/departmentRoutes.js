const express = require('express');
const departmentController = require('../controllers/departmentController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  departmentValidator,
  updateDepartmentValidator,
} = require('../validators/academicValidators');
const { mongoIdParam, paginationQuery } = require('../validators/commonValidators');

const router = express.Router();

router.use(protect);

router.get('/', paginationQuery, validateRequest, departmentController.list);
router.get('/:id', mongoIdParam('id', 'department ID'), validateRequest, departmentController.getById);
router.post('/', authorize('admin'), departmentValidator, validateRequest, departmentController.create);
router.put(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'department ID'),
  updateDepartmentValidator,
  validateRequest,
  departmentController.update
);
router.delete(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'department ID'),
  validateRequest,
  departmentController.remove
);

module.exports = router;
