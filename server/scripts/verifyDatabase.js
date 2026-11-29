const assert = require('assert');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const {
  Attendance,
  Class: ClassModel,
  Department,
  Marks,
  Staff,
  StaffAssignment,
  Student,
  Subject,
  User,
  syncAllIndexes,
} = require('../models');
const {
  assignStaffToSubjectClass,
  createStaffWithUser,
  createStudentWithUser,
  recordBulkAttendance,
  recordBulkMarks,
} = require('../services/databaseService');

async function expectRejection(fn, label) {
  let failed = false;
  try {
    await fn();
  } catch (err) {
    failed = true;
    console.log(`  [PASS] ${label} rejected (${err.code || err.name})`);
  }
  assert(failed, `Expected failure for: ${label}`);
}

async function runVerification() {
  const createdIds = {
    users: [],
    departments: [],
    classes: [],
    students: [],
    staff: [],
    subjects: [],
    attendance: [],
    marks: [],
    assignments: [],
  };

  try {
    const status = await connectDB();
    assert(status.connected, 'Failed to connect to MongoDB Atlas');
    assert.strictEqual(
      mongoose.connection.name,
      'vignans_students_portal',
      'Database name mismatch'
    );
    console.log(`[PASS] Connected to database: ${mongoose.connection.name}`);

    const collections = await syncAllIndexes();
    console.log(`[PASS] Synchronized 9 collections & indexes: ${collections.join(', ')}`);

    // 1. Create Department, Subject, Class
    const dept = await Department.create({
      name: 'Verify Computer Science',
      code: 'VCSE_TEST',
    });
    createdIds.departments.push(dept._id);

    const subject = await Subject.create({
      subjectName: 'Verify Operating Systems',
      subjectCode: 'VCS301_TEST',
      department: dept._id,
      semester: 6,
      credits: 4,
    });
    createdIds.subjects.push(subject._id);

    const classDoc = await ClassModel.create({
      department: dept._id,
      year: 3,
      semester: 6,
      section: 'A',
      batch: '2023-2027',
      academicYear: '2026-2027',
    });
    createdIds.classes.push(classDoc._id);

    // 2. Transactional Staff + User creation
    const { user: staffUser, staff } = await createStaffWithUser({
      userData: {
        name: 'Verify Faculty',
        email: 'verify.staff@vignan-test.local',
        password: 'Password123!',
      },
      staffData: {
        employeeId: 'EMP_VERIFY_001',
        department: dept._id,
        designation: 'Associate Professor',
      },
    });
    createdIds.users.push(staffUser._id);
    createdIds.staff.push(staff._id);
    console.log('  [PASS] Transactional createStaffWithUser succeeded');

    // 3. Transactional Student + User creation
    const { user: studentUser, student } = await createStudentWithUser({
      userData: {
        name: 'Verify Student',
        email: 'verify.student@vignan-test.local',
        password: 'Password123!',
      },
      studentData: {
        rollNumber: 'ROLL_VERIFY_001',
        department: dept._id,
        class: classDoc._id,
        year: 3,
        section: 'A',
        semester: 6,
        batch: '2023-2027',
      },
    });
    createdIds.users.push(studentUser._id);
    createdIds.students.push(student._id);
    console.log('  [PASS] Transactional createStudentWithUser succeeded');

    // 4. Verify transaction rollback when duplicate rollNumber fails mid-transaction
    await expectRejection(
      () =>
        createStudentWithUser({
          userData: {
            name: 'Rollback Student',
            email: 'rollback.student@vignan-test.local',
            password: 'Password123!',
          },
          studentData: {
            rollNumber: 'ROLL_VERIFY_001', // duplicate!
            department: dept._id,
            class: classDoc._id,
            year: 3,
            section: 'A',
            semester: 6,
            batch: '2023-2027',
          },
        }),
      'Duplicate rollNumber in transaction'
    );
    const leakedUser = await User.findOne({ email: 'rollback.student@vignan-test.local' });
    assert.strictEqual(leakedUser, null, 'Transaction rollback failed: User was leaked');
    console.log('  [PASS] Transaction rollback verified (no orphan User created)');

    // 5. Verify duplicate employeeId rejection
    await expectRejection(
      () =>
        createStaffWithUser({
          userData: {
            name: 'Duplicate Staff',
            email: 'dup.staff@vignan-test.local',
            password: 'Password123!',
          },
          staffData: {
            employeeId: 'EMP_VERIFY_001',
            department: dept._id,
            designation: 'Assistant Professor',
          },
        }),
      'Duplicate employeeId'
    );

    // 6. Transactional StaffAssignment + Class advisor update
    const assignment = await assignStaffToSubjectClass({
      staffId: staff._id,
      subjectId: subject._id,
      classId: classDoc._id,
      academicYear: '2026-2027',
      setAsClassAdvisor: true,
    });
    createdIds.assignments.push(assignment._id);
    console.log('  [PASS] Transactional assignStaffToSubjectClass succeeded');

    // 7. Transactional Attendance + duplicate prevention
    const attendanceDate = '2026-11-29T10:15:00.000Z';
    const [att] = await recordBulkAttendance({
      subjectId: subject._id,
      staffId: staff._id,
      classId: classDoc._id,
      date: attendanceDate,
      sessionLabel: 'Period 1',
      entries: [{ studentId: student._id, status: 'Present' }],
    });
    createdIds.attendance.push(att._id);
    console.log('  [PASS] Transactional recordBulkAttendance succeeded');

    await expectRejection(
      () =>
        Attendance.create({
          student: student._id,
          subject: subject._id,
          staff: staff._id,
          date: '2026-11-29T18:30:00.000Z', // different time on same UTC date!
          session: 'Period 1',
          status: 'Absent',
        }),
      'Duplicate attendance (same student, subject, date, session)'
    );

    // 8. Transactional Marks + duplicate & range validation
    const [mark] = await recordBulkMarks({
      subjectId: subject._id,
      examinationType: 'Mid-1',
      maxMarks: 30,
      enteredBy: staff._id,
      entries: [{ studentId: student._id, marksObtained: 27 }],
    });
    createdIds.marks.push(mark._id);
    console.log('  [PASS] Transactional recordBulkMarks succeeded');

    await expectRejection(
      () =>
        Marks.create({
          student: student._id,
          subject: subject._id,
          examinationType: 'Mid-1',
          marksObtained: 28,
          maxMarks: 30,
        }),
      'Duplicate mark (same student, subject, examinationType)'
    );

    await expectRejection(
      () =>
        Marks.create({
          student: student._id,
          subject: subject._id,
          examinationType: 'Mid-2',
          marksObtained: 35,
          maxMarks: 30,
        }),
      'marksObtained > maxMarks validation'
    );

    // 9. Verify populated relationship query
    const populatedStudent = await Student.findById(student._id)
      .populate('user', 'name email role')
      .populate('department', 'name code')
      .populate('class', 'year semester section');
    assert.strictEqual(populatedStudent.user.email, 'verify.student@vignan-test.local');
    assert.strictEqual(populatedStudent.department.code, 'VCSE_TEST');
    console.log('  [PASS] ObjectId population across User, Department, Class succeeded');
  } finally {
    // Cleanup temporary verification records
    await Promise.all([
      Attendance.deleteMany({ _id: { $in: createdIds.attendance } }),
      Marks.deleteMany({ _id: { $in: createdIds.marks } }),
      StaffAssignment.deleteMany({ _id: { $in: createdIds.assignments } }),
      Student.deleteMany({ _id: { $in: createdIds.students } }),
      Staff.deleteMany({ _id: { $in: createdIds.staff } }),
      Subject.deleteMany({ _id: { $in: createdIds.subjects } }),
      ClassModel.deleteMany({ _id: { $in: createdIds.classes } }),
      Department.deleteMany({ _id: { $in: createdIds.departments } }),
      User.deleteMany({ _id: { $in: createdIds.users } }),
    ]);
    await mongoose.connection.close();
  }
}

runVerification()
  .then(() => {
    console.log('[SUCCESS] Phase 3 database verification completed cleanly.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[FAILED] Phase 3 database verification error:', err);
    process.exit(1);
  });
