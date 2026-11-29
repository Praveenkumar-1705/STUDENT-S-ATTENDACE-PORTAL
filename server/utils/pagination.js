/**
 * Escapes special RegExp characters for safe MongoDB regex search queries.
 * @param {string} value
 * @returns {string}
 */
function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Parses page, limit, skip, and sort parameters from request query strings.
 */
function parsePagination(query = {}, { defaultLimit = 10, maxLimit = 100, defaultSort = '-createdAt' } = {}) {
  const rawPage = Number.parseInt(query.page, 10);
  const rawLimit = Number.parseInt(query.limit, 10);

  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;
  const limit =
    Number.isFinite(rawLimit) && rawLimit > 0
      ? Math.min(rawLimit, maxLimit)
      : defaultLimit;
  const skip = (page - 1) * limit;
  const sort = typeof query.sort === 'string' && query.sort.trim() ? query.sort.trim() : defaultSort;

  return { page, limit, skip, sort };
}

/**
 * Executes a paginated Mongoose query with optional populate and select.
 */
async function paginateModel(
  Model,
  filter = {},
  { page = 1, limit = 10, skip = 0, sort = '-createdAt', populate = null, select = null } = {}
) {
  let dbQuery = Model.find(filter).sort(sort).skip(skip).limit(limit);
  if (select) dbQuery = dbQuery.select(select);
  if (populate) dbQuery = dbQuery.populate(populate);

  const [items, total] = await Promise.all([
    dbQuery.lean(),
    Model.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

module.exports = {
  escapeRegex,
  parsePagination,
  paginateModel,
};
