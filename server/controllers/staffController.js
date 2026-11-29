const { Staff, User } = require('../models');
const {
  getStaffAttendanceReports,
  getStaffDashboardStats,
} = require('../services/analyticsService');
const { sanitizeUser } = require('../services/authService');
const {
  createStaffWithUser,
  deleteStaffWithUser,
  updateStaffWithUser,
} = require('../services/databaseService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { pickFields } = require('../utils/crudFactory');
const { escapeRegex, paginateModel, parsePagination } = require('../utils/pagination');
const { sendSuccess } = require('../utils/response');

const STAFF_POPULATE = [
  { path: 'user', select: 'name email role isActive' },
  { path: 'department', select: 'name code' },
];

const listStaff = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.department) filter.department = req.query.department;
  if (req.query.designation) {
    filter.designation = new RegExp(escapeRegex(req.query.designation.trim()), 'i');
  }

  if (req.query.q) {
    const regex = new RegExp(escapeRegex(req.query.q.trim()), 'i');
    const matchingUsers = await User.find({
      role: 'staff',
      $or: [{ name: regex }, { email: regex }],
    })
      .select('_id')
      .lean();

    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [
      { employeeId: regex },
      { designation: regex },
      { user: { $in: userIds } },
    ];
  }

  const paginationOptions = parsePagination(req.query, { defaultSort: 'employeeId' });
  const { items, pagination } = await paginateModel(Staff, filter, {
    ...paginationOptions,
    populate: STAFF_POPULATE,
  });

  return sendSuccess(res, {
    message: 'Staff directory fetched successfully',
    data: items,
    meta: { pagination },
  });
});

const getStaffById = asyncHandler(async (req, res) => {
  const staff = await Staff.findById(req.params.id)
    .populate(STAFF_POPULATE)
    .lean();

  if (!staff) {
    throw new AppError('Staff member not found', 404);
  }

  return sendSuccess(res, {
    message: 'Staff member fetched successfully',
    data: staff,
  });
});

const createStaff = asyncHandler(async (req, res) => {
  const userData = pickFields(req.body, ['name', 'email', 'password']);
  const staffData = pickFields(req.body, [
    'employeeId',
    'department',
    'designation',
  ]);

  const { user, staff } = await createStaffWithUser({ userData, staffData });
  const populated = await Staff.findById(staff._id)
    .populate(STAFF_POPULATE)
    .lean();

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Staff member created successfully',
    data: {
      staff: populated,
      user: sanitizeUser(user),
    },
  });
});

const updateStaff = asyncHandler(async (req, res) => {
  const userUpdates = pickFields(req.body, ['name', 'email', 'isActive']);
  const staffUpdates = pickFields(req.body, [
    'employeeId',
    'department',
    'designation',
  ]);

  const updated = await updateStaffWithUser(req.params.id, {
    userUpdates,
    staffUpdates,
  });

  return sendSuccess(res, {
    message: 'Staff member updated successfully',
    data: updated,
  });
});

const deleteStaff = asyncHandler(async (req, res) => {
  const result = await deleteStaffWithUser(req.params.id);

  return sendSuccess(res, {
    message: 'Staff member deleted successfully',
    data: result,
  });
});

const getDashboard = asyncHandler(async (req, res) => {
  const targetStaffId =
    req.user.role === 'staff'
      ? req.staffProfile?._id
      : req.query.staffId;

  if (!targetStaffId) {
    throw new AppError('Staff profile or staffId query parameter is required.', 400);
  }

  const stats = await getStaffDashboardStats(targetStaffId);
  if (!stats.staff) {
    throw new AppError('Staff member not found', 404);
  }

  return sendSuccess(res, {
    message: 'Staff dashboard statistics fetched successfully',
    data: stats,
  });
});

const getReports = asyncHandler(async (req, res) => {
  const targetStaffId =
    req.user.role === 'staff' ? req.staffProfile?._id : req.query.staffId;

  if (!targetStaffId) {
    throw new AppError('Staff profile or staffId query parameter is required.', 400);
  }

  const reports = await getStaffAttendanceReports(targetStaffId, {
    subject: req.query.subject,
    class: req.query.class,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
  });

  return sendSuccess(res, {
    message: 'Staff attendance reports fetched successfully',
    data: reports,
  });
});

module.exports = {
  listStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deleteStaff,
  getDashboard,
  getReports,
};
