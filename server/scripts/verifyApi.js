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
} = require('../models');

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:5000/api';

async function apiRequest(path, { method = 'GET', token = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
}

async function runApiVerification() {
  const cleanup = {
    adminId: null,
    deptId: null,
    subjectId: null,
    unassignedSubjectId: null,
    classId: null,
    staffId: null,
    studentId: null,
    assignmentId: null,
    attendanceId: null,
    marksId: null,
  };

  try {
    await connectDB();

    // 1. Health & Unauthorized checks
    const health = await apiRequest('/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.database.state, 'connected');
    console.log('[PASS] GET /api/health -> 200 (MongoDB connected)');

    const unauth = await apiRequest('/students');
    assert.strictEqual(unauth.status, 401);
    console.log('[PASS] Unauthenticated GET /api/students -> 401');

    // 2. Create temporary test admin (matching seed:admin) and authenticate via /api/auth/login
    const tempAdmin = await User.create({
      name: 'API Test Admin',
      email: 'api.admin@vignan-test.local',
      password: 'Password123!',
      role: 'admin',
    });
    cleanup.adminId = tempAdmin._id;
    const login = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: 'api.admin@vignan-test.local', password: 'Password123!' },
    });
    assert.strictEqual(login.status, 200);
    const adminToken = login.data.data.token;
    console.log('[PASS] POST /api/auth/login (admin) -> 200');

    const me = await apiRequest('/auth/me', { token: adminToken });
    assert.strictEqual(me.status, 200);
    assert.strictEqual(me.data.data.user.role, 'admin');
    console.log('[PASS] GET /api/auth/me -> 200');

    // 3. Validation error test
    const badDept = await apiRequest('/departments', {
      method: 'POST',
      token: adminToken,
      body: { name: '', code: '' },
    });
    assert.strictEqual(badDept.status, 400);
    assert.strictEqual(badDept.data.success, false);
    console.log('[PASS] Validation rejection on POST /api/departments -> 400');

    // 4. Create Department, Subjects, Class
    const deptRes = await apiRequest('/departments', {
      method: 'POST',
      token: adminToken,
      body: { name: 'API Verification Dept', code: 'AVD99' },
    });
    assert.strictEqual(deptRes.status, 201);
    cleanup.deptId = deptRes.data.data._id;

    const subRes = await apiRequest('/subjects', {
      method: 'POST',
      token: adminToken,
      body: {
        subjectName: 'API Verification Networks',
        subjectCode: 'AVN301',
        department: cleanup.deptId,
        semester: 6,
        credits: 4,
      },
    });
    assert.strictEqual(subRes.status, 201);
    cleanup.subjectId = subRes.data.data._id;

    const otherSubRes = await apiRequest('/subjects', {
      method: 'POST',
      token: adminToken,
      body: {
        subjectName: 'Unassigned Subject',
        subjectCode: 'AVN302',
        department: cleanup.deptId,
        semester: 6,
        credits: 3,
      },
    });
    assert.strictEqual(otherSubRes.status, 201);
    cleanup.unassignedSubjectId = otherSubRes.data.data._id;

    const classRes = await apiRequest('/classes', {
      method: 'POST',
      token: adminToken,
      body: {
        department: cleanup.deptId,
        year: 3,
        semester: 6,
        section: 'A',
        batch: '2023-2027',
        academicYear: '2026-2027',
      },
    });
    assert.strictEqual(classRes.status, 201);
    cleanup.classId = classRes.data.data._id;
    console.log('[PASS] Departments, Subjects, Classes CRUD creation -> 201');

    // 5. Create Staff and Student
    const staffRes = await apiRequest('/staff', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'API Test Faculty',
        email: 'api.staff@vignan-test.local',
        password: 'Password123!',
        employeeId: 'EMP_API_01',
        department: cleanup.deptId,
        designation: 'Assistant Professor',
      },
    });
    assert.strictEqual(staffRes.status, 201);
    cleanup.staffId = staffRes.data.data.staff._id;

    const studentRes = await apiRequest('/students', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'API Test Student',
        email: 'api.student@vignan-test.local',
        password: 'Password123!',
        rollNumber: 'ROLL_API_01',
        department: cleanup.deptId,
        class: cleanup.classId,
        year: 3,
        section: 'A',
        semester: 6,
        batch: '2023-2027',
      },
    });
    assert.strictEqual(studentRes.status, 201);
    cleanup.studentId = studentRes.data.data.student._id;
    console.log('[PASS] Transactional POST /api/staff & /api/students -> 201');

    // 6. Student list pagination & filtering
    const studentList = await apiRequest(
      `/students?page=1&limit=5&department=${cleanup.deptId}&q=ROLL_API`,
      { token: adminToken }
    );
    assert.strictEqual(studentList.status, 200);
    assert.strictEqual(studentList.data.data.length, 1);
    assert.strictEqual(studentList.data.meta.pagination.total, 1);
    console.log('[PASS] Paginated & filtered GET /api/students -> 200');

    // 7. Assign Staff to Subject & Class
    const assignRes = await apiRequest('/admin/assignments', {
      method: 'POST',
      token: adminToken,
      body: {
        staff: cleanup.staffId,
        subject: cleanup.subjectId,
        class: cleanup.classId,
        academicYear: '2026-2027',
        setAsClassAdvisor: true,
      },
    });
    assert.strictEqual(assignRes.status, 201);
    cleanup.assignmentId = assignRes.data.data._id;
    console.log('[PASS] POST /api/admin/assignments -> 201');

    // 8. Login as Staff and Student to test RBAC & ownership
    const staffLogin = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: 'api.staff@vignan-test.local', password: 'Password123!' },
    });
    const staffToken = staffLogin.data.data.token;

    const studentLogin = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: 'api.student@vignan-test.local', password: 'Password123!' },
    });
    const studentToken = studentLogin.data.data.token;

    // Student forbidden from creating department
    const forbiddenDept = await apiRequest('/departments', {
      method: 'POST',
      token: studentToken,
      body: { name: 'Forbidden', code: 'NOPE' },
    });
    assert.strictEqual(forbiddenDept.status, 403);

    // Staff forbidden from marking attendance on unassigned subject
    const unassignedAtt = await apiRequest('/attendance', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.unassignedSubjectId,
        date: '2026-11-29',
        session: 'Period 1',
        student: cleanup.studentId,
        status: 'Present',
      },
    });
    assert.strictEqual(unassignedAtt.status, 403);
    console.log('[PASS] RBAC & subject-assignment authorization enforced -> 403');

    // 9. Staff records Attendance + duplicate blocked (409)
    const attRes = await apiRequest('/attendance', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        class: cleanup.classId,
        date: '2026-11-29',
        session: 'Period 1',
        entries: [{ studentId: cleanup.studentId, status: 'Present' }],
      },
    });
    assert.strictEqual(attRes.status, 201);
    cleanup.attendanceId = attRes.data.data[0]._id;

    const dupAtt = await apiRequest('/attendance', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        class: cleanup.classId,
        date: '2026-11-29',
        session: 'Period 1',
        student: cleanup.studentId,
        status: 'Absent',
      },
    });
    assert.strictEqual(dupAtt.status, 409);
    console.log('[PASS] POST /api/attendance -> 201 & duplicate blocked -> 409');

    // 10. Staff records Marks + invalid marks range blocked (400)
    const marksRes = await apiRequest('/marks', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        examinationType: 'Mid-1',
        maxMarks: 30,
        entries: [{ studentId: cleanup.studentId, marksObtained: 28 }],
      },
    });
    assert.strictEqual(marksRes.status, 201);
    cleanup.marksId = marksRes.data.data[0]._id;

    const badMarks = await apiRequest('/marks', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        examinationType: 'Mid-2',
        maxMarks: 30,
        student: cleanup.studentId,
        marksObtained: 40,
      },
    });
    assert.strictEqual(badMarks.status, 400);
    console.log('[PASS] POST /api/marks -> 201 & marks > maxMarks -> 400');

    // 11. Dashboard statistics endpoints (Student, Staff, Admin) + Student security checks
    const [stuDash, stuSpoofDash, stfDash, stfReports, admDash, stuSummary, stuMySummary] =
      await Promise.all([
        apiRequest('/students/dashboard', { token: studentToken }),
        apiRequest(`/students/dashboard?studentId=${new mongoose.Types.ObjectId()}`, {
          token: studentToken,
        }),
        apiRequest('/staff/dashboard', { token: staffToken }),
        apiRequest('/staff/reports', { token: staffToken }),
        apiRequest('/admin/dashboard', { token: adminToken }),
        apiRequest(`/attendance/summary/${cleanup.studentId}`, { token: studentToken }),
        apiRequest('/attendance/summary/me', { token: studentToken }),
      ]);

    assert.strictEqual(stuDash.status, 200);
    assert.strictEqual(stuDash.data.data.attendance.overall.overallPercentage, 100);
    assert.strictEqual(
      String(stuSpoofDash.data.data.student._id),
      String(cleanup.studentId),
      'Student dashboard must ignore arbitrary studentId query params'
    );
    assert.strictEqual(stuMySummary.status, 200);
    assert.strictEqual(stuMySummary.data.data.overall.overallPercentage, 100);
    assert.strictEqual(stfDash.status, 200);
    assert.strictEqual(stfDash.data.data.summary.assignedSectionsCount, 1);
    assert.strictEqual(stfDash.data.data.summary.totalStudents, 1);
    assert.strictEqual(stfReports.status, 200);
    assert.strictEqual(stfReports.data.data.subjectWise.length, 1);
    assert.strictEqual(stfReports.data.data.studentWise.length, 1);
    assert.strictEqual(admDash.status, 200);
    assert.strictEqual(stuSummary.status, 200);

    // Verify Approved Leave and Cancelled sessions do not penalize attendance percentage
    const leaveAtt = await apiRequest('/attendance', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        class: cleanup.classId,
        date: '2026-11-30',
        session: 'Period 2',
        student: cleanup.studentId,
        status: 'Approved Leave',
      },
    });
    assert.strictEqual(leaveAtt.status, 201);
    const cancelAtt = await apiRequest('/attendance', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        class: cleanup.classId,
        date: '2026-11-30',
        session: 'Period 3',
        student: cleanup.studentId,
        status: 'Cancelled',
      },
    });
    assert.strictEqual(cancelAtt.status, 201);

    const policyCheck = await apiRequest('/attendance/summary/me', { token: studentToken });
    assert.strictEqual(policyCheck.data.data.overall.eligibleClasses, 1);
    assert.strictEqual(policyCheck.data.data.overall.approvedLeaveCount, 1);
    assert.strictEqual(policyCheck.data.data.overall.cancelledCount, 1);
    assert.strictEqual(policyCheck.data.data.overall.overallPercentage, 100);

    await Attendance.deleteMany({
      _id: { $in: [leaveAtt.data.data[0]._id, cancelAtt.data.data[0]._id] },
    });

    // Student cannot edit attendance or marks
    const stuEditAtt = await apiRequest(`/attendance/${cleanup.attendanceId}`, {
      method: 'PUT',
      token: studentToken,
      body: { status: 'Absent' },
    });
    assert.strictEqual(stuEditAtt.status, 403);
    const stuEditMark = await apiRequest(`/marks/${cleanup.marksId}`, {
      method: 'PUT',
      token: studentToken,
      body: { marksObtained: 30 },
    });
    assert.strictEqual(stuEditMark.status, 403);

    console.log('[PASS] Dashboard stats, institutional leave/cancelled policy, and student read-only isolation -> 200/403');
  } finally {
    await Promise.all([
      cleanup.attendanceId && Attendance.deleteOne({ _id: cleanup.attendanceId }),
      cleanup.marksId && Marks.deleteOne({ _id: cleanup.marksId }),
      cleanup.assignmentId && StaffAssignment.deleteOne({ _id: cleanup.assignmentId }),
      cleanup.studentId && Student.findById(cleanup.studentId).then(async (s) => {
        if (s) {
          await Student.deleteOne({ _id: s._id });
          await User.deleteOne({ _id: s.user });
        }
      }),
      cleanup.staffId && Staff.findById(cleanup.staffId).then(async (s) => {
        if (s) {
          await Staff.deleteOne({ _id: s._id });
          await User.deleteOne({ _id: s.user });
        }
      }),
      cleanup.classId && ClassModel.deleteOne({ _id: cleanup.classId }),
      cleanup.subjectId && Subject.deleteOne({ _id: cleanup.subjectId }),
      cleanup.unassignedSubjectId && Subject.deleteOne({ _id: cleanup.unassignedSubjectId }),
      cleanup.deptId && Department.deleteOne({ _id: cleanup.deptId }),
      cleanup.adminId && User.deleteOne({ _id: cleanup.adminId }),
    ]);
    await mongoose.connection.close();
  }
}

runApiVerification()
  .then(() => {
    console.log('[SUCCESS] Phase 4 full API verification completed cleanly.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[FAILED] Phase 4 API verification error:', err);
    process.exit(1);
  });
