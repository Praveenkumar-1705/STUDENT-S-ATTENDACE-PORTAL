const { StaffAssignment, Student } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Ensures a staff member is assigned to the target subject AND class(es) for the target students.
 * Administrators bypass assignment checks.
 */
async function assertStaffSubjectAuthorization(
  req,
  { subjectId, classId = null, studentIds = [], explicitStaffId = null }
) {
  if (req.user.role === 'admin') {
    return explicitStaffId || null;
  }

  if (req.user.role !== 'staff' || !req.staffProfile) {
    throw new AppError(
      'Only assigned faculty or administrators may manage academic records.',
      403
    );
  }

  const assignments = await StaffAssignment.find({
    staff: req.staffProfile._id,
    subject: subjectId,
    isActive: true,
  })
    .select('class')
    .lean();

  if (assignments.length === 0) {
    throw new AppError(
      'Unauthorized: you are not assigned to this subject.',
      403
    );
  }

  const assignedClassIds = new Set(assignments.map((item) => String(item.class)));

  if (classId && !assignedClassIds.has(String(classId))) {
    throw new AppError(
      'Unauthorized: you are not assigned to this class for the selected subject.',
      403
    );
  }

  if (studentIds.length > 0) {
    const uniqueStudentIds = [...new Set(studentIds.map((id) => String(id)))];
    const students = await Student.find({ _id: { $in: uniqueStudentIds } })
      .select('class')
      .lean();

    if (students.length !== uniqueStudentIds.length) {
      throw new AppError('One or more target students were not found.', 404);
    }

    const unauthorizedStudent = students.some(
      (student) => !student.class || !assignedClassIds.has(String(student.class))
    );

    if (unauthorizedStudent) {
      throw new AppError(
        'Unauthorized: one or more students do not belong to your assigned class.',
        403
      );
    }
  }

  return req.staffProfile._id;
}

module.exports = {
  assertStaffSubjectAuthorization,
};
