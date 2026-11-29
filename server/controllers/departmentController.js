const { Department, Staff, Student, Subject } = require('../models');
const AppError = require('../utils/AppError');
const { createCrudController } = require('../utils/crudFactory');
const { escapeRegex } = require('../utils/pagination');

const departmentController = createCrudController({
  Model: Department,
  entityName: 'Department',
  populate: {
    path: 'hod',
    select: 'employeeId designation user',
    populate: { path: 'user', select: 'name email' },
  },
  defaultSort: 'code',
  allowedFields: ['name', 'code', 'hod', 'description', 'isActive'],
  buildFilter: (req) => {
    const filter = {};
    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }
    if (req.query.q) {
      const regex = new RegExp(escapeRegex(req.query.q.trim()), 'i');
      filter.$or = [{ name: regex }, { code: regex }];
    }
    return filter;
  },
  beforeDelete: async (departmentId) => {
    const [studentsCount, staffCount, subjectsCount] = await Promise.all([
      Student.countDocuments({ department: departmentId }),
      Staff.countDocuments({ department: departmentId }),
      Subject.countDocuments({ department: departmentId }),
    ]);

    if (studentsCount > 0 || staffCount > 0 || subjectsCount > 0) {
      throw new AppError(
        'Cannot delete department while students, staff, or subjects are assigned to it.',
        409
      );
    }
  },
});

module.exports = departmentController;
