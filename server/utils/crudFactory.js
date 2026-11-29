const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { paginateModel, parsePagination } = require('../utils/pagination');
const { sendSuccess } = require('../utils/response');

/**
 * Picks only allowed keys from req.body to prevent mass-assignment.
 */
function pickFields(source, allowedFields) {
  if (!allowedFields || allowedFields.length === 0) return { ...source };
  const picked = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(source, field) && source[field] !== undefined) {
      picked[field] = source[field];
    }
  }
  return picked;
}

/**
 * Builds standard MVC CRUD handlers (list, getById, create, update, remove) for a Mongoose model.
 */
function createCrudController({
  Model,
  entityName,
  populate = null,
  defaultSort = '-createdAt',
  allowedFields = [],
  buildFilter = () => ({}),
  beforeDelete = null,
}) {
  const list = asyncHandler(async (req, res) => {
    const paginationOptions = parsePagination(req.query, { defaultSort });
    const filter = await buildFilter(req);

    const { items, pagination } = await paginateModel(Model, filter, {
      ...paginationOptions,
      populate,
    });

    return sendSuccess(res, {
      message: `${entityName} list fetched successfully`,
      data: items,
      meta: { pagination },
    });
  });

  const getById = asyncHandler(async (req, res) => {
    let query = Model.findById(req.params.id);
    if (populate) query = query.populate(populate);
    const doc = await query.lean();

    if (!doc) {
      throw new AppError(`${entityName} not found`, 404);
    }

    return sendSuccess(res, {
      message: `${entityName} fetched successfully`,
      data: doc,
    });
  });

  const create = asyncHandler(async (req, res) => {
    const payload = pickFields(req.body, allowedFields);
    const created = await Model.create(payload);
    const doc = populate
      ? await Model.findById(created._id).populate(populate).lean()
      : created;

    return sendSuccess(res, {
      statusCode: 201,
      message: `${entityName} created successfully`,
      data: doc,
    });
  });

  const update = asyncHandler(async (req, res) => {
    const payload = pickFields(req.body, allowedFields);
    let query = Model.findByIdAndUpdate(req.params.id, payload, {
      returnDocument: 'after',
      runValidators: true,
    });
    if (populate) query = query.populate(populate);
    const updated = await query.lean();

    if (!updated) {
      throw new AppError(`${entityName} not found`, 404);
    }

    return sendSuccess(res, {
      message: `${entityName} updated successfully`,
      data: updated,
    });
  });

  const remove = asyncHandler(async (req, res) => {
    if (beforeDelete) {
      await beforeDelete(req.params.id);
    }

    const deleted = await Model.findByIdAndDelete(req.params.id).lean();
    if (!deleted) {
      throw new AppError(`${entityName} not found`, 404);
    }

    return sendSuccess(res, {
      message: `${entityName} deleted successfully`,
      data: { id: deleted._id },
    });
  });

  return {
    list,
    getById,
    create,
    update,
    remove,
  };
}

module.exports = {
  createCrudController,
  pickFields,
};
