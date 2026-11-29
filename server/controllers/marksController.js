const { Marks } = require('../models');
const { assertStaffSubjectAuthorization } = require('../services/authorizationService');
const { recordBulkMarks } = require('../services/databaseService');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { pickFields } = require('../utils/crudFactory');
const { paginateModel, parsePagination } = require('../utils/pagination');
const { sendSuccess } = require('../utils/response');

const MARKS_POPULATE = [
  {
    path: 'student',
    select: 'rollNumber year section semester user',
    populate: { path: 'user', select: 'name email' },
  },
  { path: 'subject', select: 'subjectCode subjectName semester credits' },
  {
    path: 'enteredBy',
    select: 'employeeId user',
    populate: { path: 'user', select: 'name' },
  },
];

const listMarks = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'student') {
    if (!req.studentProfile) {
      throw new AppError('Student profile not found for authenticated user.', 404);
    }
    filter.student = req.studentProfile._id;
  } else if (req.user.role === 'staff') {
    if (!req.staffProfile) {
      throw new AppError('Staff profile not found for authenticated user.', 404);
    }
    filter.enteredBy = req.staffProfile._id;
    if (req.query.student) filter.student = req.query.student;
  } else if (req.query.student) {
    filter.student = req.query.student;
  }

  if (req.query.subject) filter.subject = req.query.subject;
  if (req.query.examinationType) filter.examinationType = req.query.examinationType;

  const paginationOptions = parsePagination(req.query, { defaultSort: '-createdAt' });
  const { items, pagination } = await paginateModel(Marks, filter, {
    ...paginationOptions,
    populate: MARKS_POPULATE,
  });

  return sendSuccess(res, {
    message: 'Marks fetched successfully',
    data: items,
    meta: { pagination },
  });
});

const recordMarks = asyncHandler(async (req, res) => {
  const entries =
    Array.isArray(req.body.entries) && req.body.entries.length > 0
      ? req.body.entries
      : [
          {
            studentId: req.body.student,
            marksObtained: req.body.marksObtained,
            remarks: req.body.remarks || '',
          },
        ];

  const staffId = await assertStaffSubjectAuthorization(req, {
    subjectId: req.body.subject,
    studentIds: entries.map((entry) => entry.studentId),
    explicitStaffId: req.body.enteredBy,
  });

  const inserted = await recordBulkMarks({
    subjectId: req.body.subject,
    examinationType: req.body.examinationType,
    maxMarks: req.body.maxMarks,
    enteredBy: staffId,
    entries,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: `${inserted.length} mark record(s) saved successfully`,
    data: inserted,
  });
});

const updateMarks = asyncHandler(async (req, res) => {
  const existing = await Marks.findById(req.params.id);
  if (!existing) {
    throw new AppError('Mark record not found', 404);
  }

  await assertStaffSubjectAuthorization(req, {
    subjectId: existing.subject,
    studentIds: [existing.student],
  });

  const updates = pickFields(req.body, [
    'marksObtained',
    'maxMarks',
    'examinationType',
    'remarks',
  ]);
  Object.assign(existing, updates);
  await existing.save();

  const populated = await Marks.findById(existing._id)
    .populate(MARKS_POPULATE)
    .lean();

  return sendSuccess(res, {
    message: 'Mark record updated successfully',
    data: populated,
  });
});

const deleteMarks = asyncHandler(async (req, res) => {
  const deleted = await Marks.findByIdAndDelete(req.params.id).lean();
  if (!deleted) {
    throw new AppError('Mark record not found', 404);
  }

  return sendSuccess(res, {
    message: 'Mark record deleted successfully',
    data: { id: deleted._id },
  });
});

module.exports = {
  listMarks,
  recordMarks,
  updateMarks,
  deleteMarks,
};
