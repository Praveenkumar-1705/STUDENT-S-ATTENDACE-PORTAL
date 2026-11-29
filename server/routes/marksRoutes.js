const express = require('express');
const {
  deleteMarks,
  listMarks,
  recordMarks,
  updateMarks,
} = require('../controllers/marksController');
const { authorize, protect } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { mongoIdParam, paginationQuery } = require('../validators/commonValidators');
const {
  createMarksValidator,
  updateMarksValidator,
} = require('../validators/recordsValidators');

const router = express.Router();

router.use(protect);

router.get('/', authorize('student', 'staff', 'admin'), paginationQuery, validateRequest, listMarks);
router.post('/', authorize('staff', 'admin'), createMarksValidator, validateRequest, recordMarks);
router.put(
  '/:id',
  authorize('staff', 'admin'),
  mongoIdParam('id', 'mark ID'),
  updateMarksValidator,
  validateRequest,
  updateMarks
);
router.delete(
  '/:id',
  authorize('admin'),
  mongoIdParam('id', 'mark ID'),
  validateRequest,
  deleteMarks
);

module.exports = router;
