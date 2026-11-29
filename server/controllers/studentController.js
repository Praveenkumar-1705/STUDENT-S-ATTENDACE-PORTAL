const { Student, User } = require('../models');
const { getStudentDashboardStats } = require('../services/analyticsService');
const { sanitizeUser } = require('../services/authService');
const {
  createStudentWithUser,
  deleteStudentWithUser,
  updateStudentWithUser,
} = require('../services/databaseService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { pickFields } = require('../utils/crudFactory');
const { escapeRegex, paginateModel, parsePagination } = require('../utils/pagination');
const { sendSuccess } = require('../utils/response');

const STUDENT_POPULATE = [
  { path: 'user', select: 'name email role isActive' },
  { path: 'department', select: 'name code' },
  { path: 'class', select: 'year semester section batch academicYear' },
];

const listStudents = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.department) filter.department = req.query.department;
  if (req.query.year) filter.year = Number(req.query.year);
  if (req.query.semester) filter.semester = Number(req.query.semester);
  if (req.query.section) filter.section = String(req.query.section).toUpperCase();
  if (req.query.batch) filter.batch = req.query.batch;
  if (req.query.class) filter.class = req.query.class;

  if (req.query.q) {
    const regex = new RegExp(escapeRegex(req.query.q.trim()), 'i');
    const matchingUsers = await User.find({
      role: 'student',
      $or: [{ name: regex }, { email: regex }],
    })
      .select('_id')
      .lean();

    const userIds = matchingUsers.map((u) => u._id);
    filter.$or = [{ rollNumber: regex }, { user: { $in: userIds } }];
  }

  const paginationOptions = parsePagination(req.query, { defaultSort: 'rollNumber' });
  const { items, pagination } = await paginateModel(Student, filter, {
    ...paginationOptions,
    populate: STUDENT_POPULATE,
  });

  return sendSuccess(res, {
    message: 'Students fetched successfully',
    data: items,
    meta: { pagination },
  });
});

const getStudentById = asyncHandler(async (req, res) => {
  if (
    req.user.role === 'student' &&
    String(req.studentProfile?._id) !== String(req.params.id)
  ) {
    throw new AppError('You can only view your own student profile.', 403);
  }

  const student = await Student.findById(req.params.id)
    .populate(STUDENT_POPULATE)
    .lean();

  if (!student) {
    throw new AppError('Student not found', 404);
  }

  return sendSuccess(res, {
    message: 'Student fetched successfully',
    data: student,
  });
});

const createStudent = asyncHandler(async (req, res) => {
  const userData = pickFields(req.body, ['name', 'email', 'password']);
  const studentData = pickFields(req.body, [
    'rollNumber',
    'department',
    'class',
    'year',
    'section',
    'semester',
    'batch',
  ]);

  const { user, student } = await createStudentWithUser({ userData, studentData });
  const populated = await Student.findById(student._id)
    .populate(STUDENT_POPULATE)
    .lean();

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Student created successfully',
    data: {
      student: populated,
      user: sanitizeUser(user),
    },
  });
});

const updateStudent = asyncHandler(async (req, res) => {
  const userUpdates = pickFields(req.body, ['name', 'email', 'isActive']);
  const studentUpdates = pickFields(req.body, [
    'rollNumber',
    'department',
    'class',
    'year',
    'section',
    'semester',
    'batch',
  ]);

  const updated = await updateStudentWithUser(req.params.id, {
    userUpdates,
    studentUpdates,
  });

  return sendSuccess(res, {
    message: 'Student updated successfully',
    data: updated,
  });
});

const deleteStudent = asyncHandler(async (req, res) => {
  const result = await deleteStudentWithUser(req.params.id);

  return sendSuccess(res, {
    message: 'Student deleted successfully',
    data: result,
  });
});

const getDashboard = asyncHandler(async (req, res) => {
  const targetStudentId =
    req.user.role === 'student'
      ? req.studentProfile?._id
      : req.query.studentId;

  if (!targetStudentId) {
    throw new AppError('Student profile or studentId query parameter is required.', 400);
  }

  const stats = await getStudentDashboardStats(targetStudentId);
  if (!stats.student) {
    throw new AppError('Student not found', 404);
  }

  return sendSuccess(res, {
    message: 'Student dashboard statistics fetched successfully',
    data: stats,
  });
});

module.exports = {
  listStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
  getDashboard,
};
