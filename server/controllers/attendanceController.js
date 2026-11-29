const { Attendance } = require('../models');
const { normalizeAttendanceDate } = require('../models/Attendance');
const { getStudentAttendanceSummary } = require('../services/analyticsService');
const { assertStaffSubjectAuthorization } = require('../services/authorizationService');
const { recordBulkAttendance } = require('../services/databaseService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { pickFields } = require('../utils/crudFactory');
const { paginateModel, parsePagination } = require('../utils/pagination');
const { sendSuccess } = require('../utils/response');

const ATTENDANCE_POPULATE = [
  {
    path: 'student',
    select: 'rollNumber year section semester user',
    populate: { path: 'user', select: 'name email' },
  },
  { path: 'subject', select: 'subjectCode subjectName semester' },
  {
    path: 'staff',
    select: 'employeeId user',
    populate: { path: 'user', select: 'name' },
  },
  { path: 'class', select: 'year semester section batch' },
];

const listAttendance = asyncHandler(async (req, res) => {
  const filter = {};

  // Students can strictly view only their own attendance records;
  // Staff are scoped to records they recorded unless admin
  if (req.user.role === 'student') {
    if (!req.studentProfile) {
      throw new AppError('Student profile not found for authenticated user.', 404);
    }
    filter.student = req.studentProfile._id;
  } else if (req.user.role === 'staff') {
    if (!req.staffProfile) {
      throw new AppError('Staff profile not found for authenticated user.', 404);
    }
    filter.staff = req.staffProfile._id;
    if (req.query.student) filter.student = req.query.student;
  } else if (req.query.student) {
    filter.student = req.query.student;
  }

  if (req.query.subject) filter.subject = req.query.subject;
  if (req.user.role === 'admin' && req.query.staff) filter.staff = req.query.staff;
  if (req.query.class) filter.class = req.query.class;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.session) filter.session = req.query.session;

  if (req.query.startDate || req.query.endDate) {
    filter.date = {};
    if (req.query.startDate) {
      filter.date.$gte = normalizeAttendanceDate(req.query.startDate);
    }
    if (req.query.endDate) {
      filter.date.$lte = normalizeAttendanceDate(req.query.endDate);
    }
  }

  const paginationOptions = parsePagination(req.query, { defaultSort: '-date -createdAt' });
  const { items, pagination } = await paginateModel(Attendance, filter, {
    ...paginationOptions,
    populate: ATTENDANCE_POPULATE,
  });

  return sendSuccess(res, {
    message: 'Attendance records fetched successfully',
    data: items,
    meta: { pagination },
  });
});

const getMyAttendanceSummary = asyncHandler(async (req, res) => {
  if (!req.studentProfile) {
    throw new AppError('Student profile not found for authenticated user.', 404);
  }

  const summary = await getStudentAttendanceSummary(req.studentProfile._id);

  return sendSuccess(res, {
    message: 'Student attendance summary fetched successfully',
    data: summary,
  });
});

const getStudentSummary = asyncHandler(async (req, res) => {
  const { studentId } = req.params;

  if (
    req.user.role === 'student' &&
    String(req.studentProfile?._id) !== String(studentId)
  ) {
    throw new AppError('You can only access your own attendance summary.', 403);
  }

  const summary = await getStudentAttendanceSummary(studentId);

  return sendSuccess(res, {
    message: 'Student attendance summary fetched successfully',
    data: summary,
  });
});

const recordAttendance = asyncHandler(async (req, res) => {
  const entries =
    Array.isArray(req.body.entries) && req.body.entries.length > 0
      ? req.body.entries
      : [
          {
            studentId: req.body.student,
            status: req.body.status,
            remarks: req.body.remarks || '',
          },
        ];

  const staffId = await assertStaffSubjectAuthorization(req, {
    subjectId: req.body.subject,
    classId: req.body.class || null,
    studentIds: entries.map((entry) => entry.studentId),
    explicitStaffId: req.body.staff,
  });

  if (!staffId) {
    throw new AppError('staff ID is required when recording attendance as admin.', 400);
  }

  const inserted = await recordBulkAttendance({
    subjectId: req.body.subject,
    staffId,
    classId: req.body.class || null,
    date: req.body.date,
    sessionLabel: req.body.session,
    entries,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: `${inserted.length} attendance record(s) saved successfully`,
    data: inserted,
  });
});

const updateAttendance = asyncHandler(async (req, res) => {
  const existing = await Attendance.findById(req.params.id);
  if (!existing) {
    throw new AppError('Attendance record not found', 404);
  }

  await assertStaffSubjectAuthorization(req, {
    subjectId: existing.subject,
    classId: existing.class || null,
    studentIds: [existing.student],
  });

  const updates = pickFields(req.body, ['status', 'session', 'remarks']);
  const updated = await Attendance.findByIdAndUpdate(req.params.id, updates, {
    returnDocument: 'after',
    runValidators: true,
  })
    .populate(ATTENDANCE_POPULATE)
    .lean();

  return sendSuccess(res, {
    message: 'Attendance record updated successfully',
    data: updated,
  });
});

const deleteAttendance = asyncHandler(async (req, res) => {
  const deleted = await Attendance.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    throw new AppError('Attendance record not found', 404);
  }

  return sendSuccess(res, {
    message: 'Attendance record deleted successfully',
    data: { id: deleted._id },
  });
});

module.exports = {
  listAttendance,
  getMyAttendanceSummary,
  getStudentSummary,
  recordAttendance,
  updateAttendance,
  deleteAttendance,
};
