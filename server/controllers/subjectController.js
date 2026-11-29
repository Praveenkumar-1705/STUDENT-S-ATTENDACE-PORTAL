const { Attendance, Marks, Subject } = require('../models');
const AppError = require('../utils/AppError');
const { createCrudController } = require('../utils/crudFactory');
const { escapeRegex } = require('../utils/pagination');

const subjectController = createCrudController({
  Model: Subject,
  entityName: 'Subject',
  populate: { path: 'department', select: 'name code' },
  defaultSort: 'semester subjectCode',
  allowedFields: [
    'subjectName',
    'subjectCode',
    'department',
    'semester',
    'credits',
    'isActive',
  ],
  buildFilter: (req) => {
    const filter = {};
    if (req.query.department) filter.department = req.query.department;
    if (req.query.semester) filter.semester = Number(req.query.semester);
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.q) {
      const regex = new RegExp(escapeRegex(req.query.q.trim()), 'i');
      filter.$or = [{ subjectName: regex }, { subjectCode: regex }];
    }
    return filter;
  },
  beforeDelete: async (subjectId) => {
    const [attendanceCount, marksCount] = await Promise.all([
      Attendance.countDocuments({ subject: subjectId }),
      Marks.countDocuments({ subject: subjectId }),
    ]);
    if (attendanceCount > 0 || marksCount > 0) {
      throw new AppError(
        'Cannot delete subject with existing attendance or marks records.',
        409
      );
    }
  },
});

module.exports = subjectController;
