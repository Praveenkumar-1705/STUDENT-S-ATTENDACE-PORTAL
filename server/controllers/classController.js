const { Class: ClassModel, StaffAssignment, Student } = require('../models');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { createCrudController } = require('../utils/crudFactory');
const { paginateModel, parsePagination } = require('../utils/pagination');
const { sendSuccess } = require('../utils/response');

const baseClassController = createCrudController({
  Model: ClassModel,
  entityName: 'Class',
  populate: [
    { path: 'department', select: 'name code' },
    {
      path: 'classAdvisor',
      select: 'employeeId designation user',
      populate: { path: 'user', select: 'name email' },
    },
  ],
  defaultSort: 'year semester section',
  allowedFields: [
    'department',
    'year',
    'semester',
    'section',
    'batch',
    'academicYear',
    'classAdvisor',
    'isActive',
  ],
  buildFilter: (req) => {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.year) filter.year = Number(req.query.year);
    if (req.query.semester) filter.semester = Number(req.query.semester);
    if (req.query.section) filter.section = String(req.query.section).toUpperCase();
    if (req.query.batch) filter.batch = req.query.batch;
    if (req.query.academicYear) filter.academicYear = req.query.academicYear;
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    return filter;
  },
  beforeDelete: async (classId) => {
    const [studentsCount, assignmentsCount] = await Promise.all([
      Student.countDocuments({ class: classId }),
      StaffAssignment.countDocuments({ class: classId }),
    ]);
    if (studentsCount > 0 || assignmentsCount > 0) {
      throw new AppError(
        'Cannot delete class while students or staff assignments reference it.',
        409
      );
    }
  },
});

const getClassStudents = asyncHandler(async (req, res) => {
  const classDoc = await ClassModel.findById(req.params.id)
    .populate('department', 'name code')
    .lean();
  if (!classDoc) {
    throw new AppError('Class not found', 404);
  }

  if (req.user.role === 'staff') {
    const isAssigned = await StaffAssignment.exists({
      staff: req.staffProfile?._id,
      class: req.params.id,
      isActive: true,
    });
    if (!isAssigned) {
      throw new AppError('Unauthorized: you are not assigned to this class.', 403);
    }
  }

  const paginationOptions = parsePagination(req.query, { defaultSort: 'rollNumber' });
  const { items, pagination } = await paginateModel(
    Student,
    { class: req.params.id },
    {
      ...paginationOptions,
      populate: [
        { path: 'user', select: 'name email isActive' },
        { path: 'department', select: 'name code' },
      ],
    }
  );

  return sendSuccess(res, {
    message: 'Class students fetched successfully',
    data: items,
    meta: { class: classDoc, pagination },
  });
});

module.exports = {
  ...baseClassController,
  getClassStudents,
};
