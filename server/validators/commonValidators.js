const { param, query } = require('express-validator');

function mongoIdParam(field = 'id', label = 'ID') {
  return param(field).isMongoId().withMessage(`Invalid ${label} format`);
}

const paginationQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be between 1 and 100'),
];

module.exports = {
  mongoIdParam,
  paginationQuery,
};
