const { User } = require('../models');
const { getAdminDashboardStats } = require('../services/analyticsService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { escapeRegex, paginateModel, parsePagination } = require('../utils/pagination');
const { sendSuccess } = require('../utils/response');

const getDashboard = asyncHandler(async (req, res) => {
  const stats = await getAdminDashboardStats();

  return sendSuccess(res, {
    message: 'Admin dashboard statistics fetched successfully',
    data: stats,
  });
});

const listUsers = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }
  if (req.query.q) {
    const regex = new RegExp(escapeRegex(req.query.q.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const paginationOptions = parsePagination(req.query, { defaultSort: '-createdAt' });
  const { items, pagination } = await paginateModel(User, filter, {
    ...paginationOptions,
    select: '-password',
  });

  return sendSuccess(res, {
    message: 'Users fetched successfully',
    data: items,
    meta: { pagination },
  });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const { isActive } = req.body;
  if (typeof isActive !== 'boolean') {
    throw new AppError('isActive must be a boolean value', 400);
  }

  if (String(req.params.id) === String(req.user._id) && !isActive) {
    throw new AppError('You cannot deactivate your own admin account', 400);
  }

  const updated = await User.findByIdAndUpdate(
    req.params.id,
    { isActive },
    { returnDocument: 'after', runValidators: true }
  )
    .select('-password')
    .lean();

  if (!updated) {
    throw new AppError('User not found', 404);
  }

  return sendSuccess(res, {
    message: 'User status updated successfully',
    data: updated,
  });
});

module.exports = {
  getDashboard,
  listUsers,
  updateUserStatus,
};
