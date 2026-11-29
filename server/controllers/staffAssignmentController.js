const { StaffAssignment } = require('../models');
const { assignStaffToSubjectClass } = require('../services/databaseService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { paginateModel, parsePagination } = require('../utils/pagination');
const { sendSuccess } = require('../utils/response');

const ASSIGNMENT_POPULATE = [
  {
    path: 'staff',
    select: 'employeeId designation user',
    populate: { path: 'user', select: 'name email' },
  },
  { path: 'subject', select: 'subjectCode subjectName semester credits' },
  {
    path: 'class',
    select: 'year semester section batch academicYear department',
    populate: { path: 'department', select: 'name code' },
  },
];

const listAssignments = asyncHandler(async (req, res) => {
  const filter = {};

  // Staff can view their own assignments unless explicitly admin
  if (req.user.role === 'staff') {
    if (!req.staffProfile) {
      throw new AppError('Staff profile not found for authenticated user', 404);
    }
    filter.staff = req.staffProfile._id;
  } else if (req.query.staff) {
    filter.staff = req.query.staff;
  }

  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.class) filter.class = req.query.class;
  if (req.query.academicYear) filter.academicYear = req.query.academicYear;
  if (req.query.isActive !== undefined) {
    filter.isActive = req.query.isActive === 'true';
  }

  const paginationOptions = parsePagination(req.query, { defaultSort: '-createdAt' });
  const { items, pagination } = await paginateModel(StaffAssignment, filter, {
    ...paginationOptions,
    populate: ASSIGNMENT_POPULATE,
  });

  return sendSuccess(res, {
    message: 'Staff assignments fetched successfully',
    data: items,
    meta: { pagination },
  });
});

const createAssignment = asyncHandler(async (req, res) => {
  const assignment = await assignStaffToSubjectClass({
    staffId: req.body.staff,
    subjectId: req.body.subject,
    classId: req.body.class,
    academicYear: req.body.academicYear,
    setAsClassAdvisor: Boolean(req.body.setAsClassAdvisor),
  });

  const populated = await StaffAssignment.findById(assignment._id)
    .populate(ASSIGNMENT_POPULATE)
    .lean();

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Staff assignment created successfully',
    data: populated,
  });
});

const deleteAssignment = asyncHandler(async (req, res) => {
  const deleted = await StaffAssignment.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    throw new AppError('Staff assignment not found', 404);
  }

  return sendSuccess(res, {
    message: 'Staff assignment removed successfully',
    data: { id: deleted._id },
  });
});

module.exports = {
  listAssignments,
  createAssignment,
  deleteAssignment,
};
