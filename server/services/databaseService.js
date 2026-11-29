const {
  Attendance,
  Class: ClassModel,
  Marks,
  Staff,
  StaffAssignment,
  Student,
  User,
} = require('../models');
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
  createStaffWithUser,
  assignStaffToSubjectClass,
  recordBulkAttendance,
  recordBulkMarks,
};
