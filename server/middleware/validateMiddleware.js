const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

/**
 * Express middleware that collects express-validator errors and forwards a 400 AppError.
 */
function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((item) => ({
    field: item.path || item.param,
    message: item.msg,
  }));

  return next(new AppError(errors[0].message || 'Invalid request data', 400, errors));
}

module.exports = {
  validateRequest,
};
