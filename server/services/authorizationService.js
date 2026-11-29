const { StaffAssignment } = require('../models');
const AppError = require('../utils/AppError');

/**
 * Ensures a staff member is assigned to the target subject (admins bypass).
 * Resolves the effective staff ObjectId for audit fields.
 */
async function assertStaffSubjectAuthorization(req, subjectId, explicitStaffId = null) {
  if (req.user.role === 'admin') {
    return explicitStaffId || null;
  }

  if (req.user.role !== 'staff' || !req.staffProfile) {
    throw new AppError('Only assigned faculty or administrators may modify academic records.', 403);
  }

  const assigned = await StaffAssignment.exists({
    staff: req.staffProfile._id,
    subject: subjectId,
    isActive: true,
  });

  if (!assigned) {
    throw new AppError(
      'Unauthorized: you are not assigned to this subject.',
      403
    );
  }

  return req.staffProfile._id;
}

module.exports = {
  assertStaffSubjectAuthorization,
};
