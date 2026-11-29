const {
  Attendance,
  Class: ClassModel,
  Marks,
  Staff,
  StaffAssignment,
  Student,
  User,
} = require('../models');
const AppError = require('../utils/AppError');
const withTransaction = require('../utils/withTransaction');

/**
 * Atomically creates a User account (role: 'student') and its linked Student profile.
 */
async function createStudentWithUser({ userData, studentData }) {
  return withTransaction(async (session) => {
    const [user] = await User.create(
      [{ ...userData, role: 'student' }],
      { session }
    );
    const [student] = await Student.create(
      [{ ...studentData, user: user._id }],
      { session }
    );
    return { user, student };
  });
}

/**
 * Atomically updates a Student profile and linked User account fields.
 */
async function updateStudentWithUser(studentId, { userUpdates = {}, studentUpdates = {} }) {
  return withTransaction(async (session) => {
    const existing = await Student.findById(studentId).session(session);
    if (!existing) {
      throw new AppError('Student not found', 404);
    }

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(existing.user, userUpdates, {
        session,
        runValidators: true,
      });
    }

    if (Object.keys(studentUpdates).length > 0) {
      await Student.findByIdAndUpdate(studentId, studentUpdates, {
        session,
        runValidators: true,
      });
    }

    return Student.findById(studentId)
      .populate('user', 'name email role isActive')
      .populate('department', 'name code')
      .populate('class', 'year semester section batch academicYear')
      .session(session)
      .lean();
  });
}

/**
 * Atomically deletes a Student profile, linked attendance/marks, and its User account.
 */
async function deleteStudentWithUser(studentId) {
  return withTransaction(async (session) => {
    const student = await Student.findById(studentId).session(session);
    if (!student) {
      throw new AppError('Student not found', 404);
    }

    await Promise.all([
      Attendance.deleteMany({ student: student._id }, { session }),
      Marks.deleteMany({ student: student._id }, { session }),
      Student.deleteOne({ _id: student._id }, { session }),
      User.deleteOne({ _id: student.user }, { session }),
    ]);

    return { id: student._id };
  });
}

/**
 * Atomically creates a User account (role: 'staff') and its linked Staff profile.
 */
async function createStaffWithUser({ userData, staffData }) {
  return withTransaction(async (session) => {
    const [user] = await User.create(
      [{ ...userData, role: 'staff' }],
      { session }
    );
    const [staff] = await Staff.create(
      [{ ...staffData, user: user._id }],
      { session }
    );
    return { user, staff };
  });
}

/**
 * Atomically updates a Staff profile and linked User account fields.
 */
async function updateStaffWithUser(staffId, { userUpdates = {}, staffUpdates = {} }) {
  return withTransaction(async (session) => {
    const existing = await Staff.findById(staffId).session(session);
    if (!existing) {
      throw new AppError('Staff member not found', 404);
    }

    if (Object.keys(userUpdates).length > 0) {
      await User.findByIdAndUpdate(existing.user, userUpdates, {
        session,
        runValidators: true,
      });
    }

    if (Object.keys(staffUpdates).length > 0) {
      await Staff.findByIdAndUpdate(staffId, staffUpdates, {
        session,
        runValidators: true,
      });
    }

    return Staff.findById(staffId)
      .populate('user', 'name email role isActive')
      .populate('department', 'name code')
      .session(session)
      .lean();
  });
}

/**
 * Atomically deletes a Staff profile, assignments, and its User account.
 */
async function deleteStaffWithUser(staffId) {
  return withTransaction(async (session) => {
    const staff = await Staff.findById(staffId).session(session);
    if (!staff) {
      throw new AppError('Staff member not found', 404);
    }

    await Promise.all([
      StaffAssignment.deleteMany({ staff: staff._id }, { session }),
      Staff.deleteOne({ _id: staff._id }, { session }),
      User.deleteOne({ _id: staff.user }, { session }),
    ]);

    return { id: staff._id };
  });
}

/**
 * Atomically assigns a staff member to a subject & class, optionally setting them as class advisor.
 */
async function assignStaffToSubjectClass({
  staffId,
  subjectId,
  classId,
  academicYear,
  setAsClassAdvisor = false,
}) {
  return withTransaction(async (session) => {
    const [assignment] = await StaffAssignment.create(
      [
        {
          staff: staffId,
          subject: subjectId,
          class: classId,
          academicYear,
        },
      ],
      { session }
    );

    if (setAsClassAdvisor) {
      await ClassModel.findByIdAndUpdate(
        classId,
        { classAdvisor: staffId },
        { session, runValidators: true }
      );
    }

    return assignment;
  });
}

/**
 * Atomically inserts a batch of attendance records for a class session.
 */
async function recordBulkAttendance({
  subjectId,
  staffId,
  classId = null,
  date,
  sessionLabel,
  entries,
}) {
  return withTransaction(async (session) => {
    const docs = entries.map((entry) => ({
      student: entry.studentId,
      subject: subjectId,
      staff: staffId,
      class: classId,
      date,
      session: sessionLabel,
      status: entry.status,
      remarks: entry.remarks || '',
    }));

    return Attendance.insertMany(docs, { session });
  });
}

/**
 * Atomically inserts examination marks for a batch of students.
 */
async function recordBulkMarks({
  subjectId,
  examinationType,
  maxMarks,
  enteredBy = null,
  entries,
}) {
  return withTransaction(async (session) => {
    const docs = entries.map((entry) => ({
      student: entry.studentId,
      subject: subjectId,
      examinationType,
      marksObtained: entry.marksObtained,
      maxMarks,
      enteredBy,
      remarks: entry.remarks || '',
    }));

    return Marks.insertMany(docs, { session });
  });
}

module.exports = {
  createStudentWithUser,
  updateStudentWithUser,
  deleteStudentWithUser,
  createStaffWithUser,
  updateStaffWithUser,
  deleteStaffWithUser,
  assignStaffToSubjectClass,
  recordBulkAttendance,
  recordBulkMarks,
};
