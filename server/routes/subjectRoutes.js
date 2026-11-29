const express = require('express');
const subjectController = require('../controllers/subjectController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const {
  subjectValidator,
  updateSubjectValidator,
} = require('../validators/academicValidators');
const { mongoIdParam, paginationQuery } = require('../validators/commonValidators');

const router = express.Router();

router.use(protect);

router.get('/', paginationQuery, validateRequest, subjectController.list);
router.get('/:id', mongoIdParam('id', 'subject ID'), validateRequest, subjectController.getById);
router.post('/', authorize('admin'), subjectValidator, validateRequest, subjectController.create);
router.put(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'subject ID'),
  updateSubjectValidator,
  validateRequest,
  subjectController.update
);
router.delete(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'subject ID'),
  validateRequest,
  subjectController.remove
);

module.exports = router;
