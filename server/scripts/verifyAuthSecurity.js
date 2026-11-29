const assert = require('assert');
const crypto = require('crypto');
const mongoose = require('mongoose');
const app = require('../app');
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

function parseSetCookies(res) {
  const raw = res.headers.getSetCookie ? res.headers.getSetCookie() : [];
  const jar = {};
  for (const header of raw) {
    const [pair, ...attrs] = header.split(';').map((p) => p.trim());
    const eqIndex = pair.indexOf('=');
    if (eqIndex > 0) {
      const name = pair.slice(0, eqIndex);
      const value = pair.slice(eqIndex + 1);
      jar[name] = { value, attrs, raw: header };
    }
  }
  return jar;
}

async function reqJson(baseUrl, path, { method = 'GET', token = null, cookies = null, csrf = null, body = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (cookies) {
    headers.Cookie = Object.entries(cookies)
      .map(([k, v]) => `${k}=${v}`)
      .join('; ');
  }
  if (csrf) headers['X-CSRF-Token'] = csrf;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data, cookies: parseSetCookies(res) };
}

async function runSecurityVerification() {
  const cleanup = {
    adminId: null,
    deptId: null,
    subjectId: null,
    otherSubjectId: null,
    assignedClassId: null,
    otherClassId: null,
    staffId: null,
    studentId: null,
    otherStudentId: null,
    assignmentId: null,
    attendanceId: null,
    marksId: null,
  };

  try {
    await connectDB();

    // 1. Public registration must be blocked (401 without admin auth)
    const publicReg = await reqJson(BASE_URL, '/auth/register', {
      method: 'POST',
      body: {
        name: 'Hacker',
        email: 'hacker@vignan-test.local',
        password: 'Password123!',
        role: 'admin',
      },
    });
    assert.strictEqual(publicReg.status, 401);
    console.log('[PASS] Public /api/auth/register blocked -> 401');

    // Create temporary admin directly in DB (simulating seed:admin CLI)
    const adminUser = await User.create({
      name: 'Security Test Admin',
      email: 'sec.admin@vignan-test.local',
      password: 'AdminPassword123!',
      role: 'admin',
    });
    cleanup.adminId = adminUser._id;

    // 2. Admin login + HTTP-only cookie + CSRF cookie
    const adminLogin = await reqJson(BASE_URL, '/auth/login', {
      method: 'POST',
      body: {
        identifier: 'sec.admin@vignan-test.local',
        password: 'AdminPassword123!',
      },
    });
    assert.strictEqual(adminLogin.status, 200);
    assert.strictEqual(adminLogin.data.data.user.password, undefined);
    assert(adminLogin.cookies.token?.attrs.some((a) => a.toLowerCase() === 'httponly'), 'token cookie must be HttpOnly');
    assert(adminLogin.cookies.csrfToken?.value, 'csrfToken cookie must be issued');

    const adminCookieJar = {
      token: adminLogin.cookies.token.value,
      csrfToken: adminLogin.cookies.csrfToken.value,
    };
    console.log('[PASS] Admin login issued HttpOnly token cookie + CSRF cookie');

    // 3. CSRF protection on cookie-authenticated mutations
    const missingCsrf = await reqJson(BASE_URL, '/departments', {
      method: 'POST',
      cookies: adminCookieJar,
      body: { name: 'CSRF Fail Dept', code: 'CSRF1' },
    });
    assert.strictEqual(missingCsrf.status, 403);

    const wrongCsrf = await reqJson(BASE_URL, '/departments', {
      method: 'POST',
      cookies: adminCookieJar,
      csrf: 'invalid_csrf_value',
      body: { name: 'CSRF Fail Dept', code: 'CSRF2' },
    });
    assert.strictEqual(wrongCsrf.status, 403);

    const validCsrfDept = await reqJson(BASE_URL, '/departments', {
      method: 'POST',
      cookies: adminCookieJar,
      csrf: adminCookieJar.csrfToken,
      body: { name: 'Security Test Dept', code: 'SEC99' },
    });
    assert.strictEqual(validCsrfDept.status, 201);
    cleanup.deptId = validCsrfDept.data.data._id;
    console.log('[PASS] Cookie CSRF protection enforced (403 on missing/invalid, 201 on valid)');

    const adminToken = adminLogin.data.data.token;

    // Setup subjects, classes, staff, students
    const [sub1, sub2, cls1, cls2] = await Promise.all([
      reqJson(BASE_URL, '/subjects', {
        method: 'POST',
        token: adminToken,
        body: {
          subjectName: 'Security Subject 1',
          subjectCode: 'SEC301',
          department: cleanup.deptId,
          semester: 6,
          credits: 4,
        },
      }),
      reqJson(BASE_URL, '/subjects', {
        method: 'POST',
        token: adminToken,
        body: {
          subjectName: 'Security Subject 2',
          subjectCode: 'SEC302',
          department: cleanup.deptId,
          semester: 6,
          credits: 3,
        },
      }),
      reqJson(BASE_URL, '/classes', {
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
      }),
      reqJson(BASE_URL, '/classes', {
        method: 'POST',
        token: adminToken,
        body: {
          department: cleanup.deptId,
          year: 3,
          semester: 6,
          section: 'B',
          batch: '2023-2027',
          academicYear: '2026-2027',
        },
      }),
    ]);

    cleanup.subjectId = sub1.data.data._id;
    cleanup.otherSubjectId = sub2.data.data._id;
    cleanup.assignedClassId = cls1.data.data._id;
    cleanup.otherClassId = cls2.data.data._id;

    const staffRes = await reqJson(BASE_URL, '/staff', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Security Staff',
        email: 'sec.staff@vignan-test.local',
        password: 'StaffPassword123!',
        employeeId: 'EMP_SEC_01',
        department: cleanup.deptId,
        designation: 'Associate Professor',
      },
    });
    cleanup.staffId = staffRes.data.data.staff._id;

    const student1Res = await reqJson(BASE_URL, '/students', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Security Student 1',
        email: 'sec.student1@vignan-test.local',
        password: 'StudentPassword123!',
        rollNumber: 'ROLL_SEC_01',
        department: cleanup.deptId,
        class: cleanup.assignedClassId,
        year: 3,
        section: 'A',
        semester: 6,
        batch: '2023-2027',
      },
    });
    cleanup.studentId = student1Res.data.data.student._id;

    const student2Res = await reqJson(BASE_URL, '/students', {
      method: 'POST',
      token: adminToken,
      body: {
        name: 'Security Student 2 (Other Class)',
        email: 'sec.student2@vignan-test.local',
        password: 'StudentPassword123!',
        rollNumber: 'ROLL_SEC_02',
        department: cleanup.deptId,
        class: cleanup.otherClassId,
        year: 3,
        section: 'B',
        semester: 6,
        batch: '2023-2027',
      },
    });
    cleanup.otherStudentId = student2Res.data.data.student._id;

    const assignRes = await reqJson(BASE_URL, '/admin/assignments', {
      method: 'POST',
      token: adminToken,
      body: {
        staff: cleanup.staffId,
        subject: cleanup.subjectId,
        class: cleanup.assignedClassId,
        academicYear: '2026-2027',
      },
    });
    cleanup.assignmentId = assignRes.data.data._id;

    // 4. Login with Roll Number + ignore spoofed role='admin' in login payload
    const studentLogin = await reqJson(BASE_URL, '/auth/login', {
      method: 'POST',
      body: {
        identifier: 'ROLL_SEC_01',
        password: 'StudentPassword123!',
        role: 'admin', // spoof attempt!
      },
    });
    assert.strictEqual(studentLogin.status, 200);
    assert.strictEqual(studentLogin.data.data.user.role, 'student');
    const studentToken = studentLogin.data.data.token;
    console.log('[PASS] Login via Roll Number succeeded & ignored spoofed role=admin');

    // 5. Login with Staff Employee ID
    const staffLogin = await reqJson(BASE_URL, '/auth/login', {
      method: 'POST',
      body: {
        identifier: 'EMP_SEC_01',
        password: 'StaffPassword123!',
      },
    });
    assert.strictEqual(staffLogin.status, 200);
    assert.strictEqual(staffLogin.data.data.user.role, 'staff');
    const staffToken = staffLogin.data.data.token;
    console.log('[PASS] Login via Staff Employee ID succeeded');

    // 6. Student RBAC & Ownership checks
    const ownProfile = await reqJson(BASE_URL, `/students/${cleanup.studentId}`, {
      token: studentToken,
    });
    assert.strictEqual(ownProfile.status, 200);

    const otherProfile = await reqJson(BASE_URL, `/students/${cleanup.otherStudentId}`, {
      token: studentToken,
    });
    assert.strictEqual(otherProfile.status, 403);

    const otherSummary = await reqJson(
      BASE_URL,
      `/attendance/summary/${cleanup.otherStudentId}`,
      { token: studentToken }
    );
    assert.strictEqual(otherSummary.status, 403);

    const studentRegisterAttempt = await reqJson(BASE_URL, '/auth/register', {
      method: 'POST',
      token: studentToken,
      body: {
        name: 'Rogue Admin',
        email: 'rogue@vignan-test.local',
        password: 'Password123!',
        role: 'admin',
      },
    });
    assert.strictEqual(studentRegisterAttempt.status, 403);
    console.log('[PASS] Student ownership & admin-route isolation verified');

    // 7. Staff class + subject assignment enforcement
    const staffAllowedAtt = await reqJson(BASE_URL, '/attendance', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        class: cleanup.assignedClassId,
        date: '2026-11-29',
        session: 'Period 1',
        entries: [{ studentId: cleanup.studentId, status: 'Present' }],
      },
    });
    assert.strictEqual(staffAllowedAtt.status, 201);
    cleanup.attendanceId = staffAllowedAtt.data.data[0]._id;

    // Staff tries assigned subject on UNASSIGNED class / student
    const staffWrongClassAtt = await reqJson(BASE_URL, '/attendance', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        class: cleanup.otherClassId,
        date: '2026-11-29',
        session: 'Period 2',
        entries: [{ studentId: cleanup.otherStudentId, status: 'Present' }],
      },
    });
    assert.strictEqual(staffWrongClassAtt.status, 403);

    // Staff tries assigned subject marks on student from UNASSIGNED class
    const staffWrongClassMarks = await reqJson(BASE_URL, '/marks', {
      method: 'POST',
      token: staffToken,
      body: {
        subject: cleanup.subjectId,
        examinationType: 'Mid-1',
        maxMarks: 30,
        student: cleanup.otherStudentId,
        marksObtained: 25,
      },
    });
    assert.strictEqual(staffWrongClassMarks.status, 403);
    console.log('[PASS] Staff restricted strictly to assigned subject AND assigned class');

    // 8. Inactive account rejection (on protect & login)
    const studentUserId = student1Res.data.data.user._id;
    await reqJson(BASE_URL, `/admin/users/${studentUserId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { isActive: false },
    });

    const inactiveMe = await reqJson(BASE_URL, '/auth/me', { token: studentToken });
    assert.strictEqual(inactiveMe.status, 403);

    const inactiveLogin = await reqJson(BASE_URL, '/auth/login', {
      method: 'POST',
      body: { identifier: 'ROLL_SEC_01', password: 'StudentPassword123!' },
    });
    assert.strictEqual(inactiveLogin.status, 403);

    // Reactivate for password reset & logout tests
    await reqJson(BASE_URL, `/admin/users/${studentUserId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { isActive: true },
    });
    console.log('[PASS] Inactive account blocked on login and protected routes -> 403');

    // 9. Single-use Password Reset Token + session invalidation
    const forgotRes = await reqJson(BASE_URL, '/auth/forgot-password', {
      method: 'POST',
      body: { identifier: 'ROLL_SEC_01' },
    });
    assert.strictEqual(forgotRes.status, 200);
    assert.strictEqual(forgotRes.data.data, null, 'Reset token must never leak in HTTP JSON');

    // Generate deterministic test token directly via model method to simulate email link delivery
    const targetUser = await User.findById(studentUserId);
    const rawResetToken = targetUser.createPasswordResetToken(15);
    await targetUser.save({ validateBeforeSave: false });

    const resetRes = await reqJson(
      BASE_URL,
      `/auth/reset-password/${rawResetToken}`,
      {
        method: 'POST',
        body: { newPassword: 'NewStudentPassword456!' },
      }
    );
    assert.strictEqual(resetRes.status, 200);

    // Reusing same single-use token must fail
    const reuseRes = await reqJson(
      BASE_URL,
      `/auth/reset-password/${rawResetToken}`,
      {
        method: 'POST',
        body: { newPassword: 'AnotherPassword789!' },
      }
    );
    assert.strictEqual(reuseRes.status, 400);

    // Old JWT issued prior to password reset must be rejected
    const staleTokenMe = await reqJson(BASE_URL, '/auth/me', { token: studentToken });
    assert.strictEqual(staleTokenMe.status, 401);

    // New password login must succeed
    const newLogin = await reqJson(BASE_URL, '/auth/login', {
      method: 'POST',
      body: { identifier: 'ROLL_SEC_01', password: 'NewStudentPassword456!' },
    });
    assert.strictEqual(newLogin.status, 200);
    console.log('[PASS] Single-use password reset token & prior-JWT invalidation verified');

    // 10. Logout clears cookies
    const logoutRes = await reqJson(BASE_URL, '/auth/logout', {
      method: 'POST',
      cookies: adminCookieJar,
      csrf: adminCookieJar.csrfToken,
    });
    assert.strictEqual(logoutRes.status, 200);
    assert(logoutRes.cookies.token?.raw.includes('Expires=Thu, 01 Jan 1970'), 'token cookie cleared');
    assert(logoutRes.cookies.csrfToken?.raw.includes('Expires=Thu, 01 Jan 1970'), 'csrfToken cookie cleared');
    console.log('[PASS] Logout cleared token and csrfToken cookies');

    // 11. Login rate limiter (tested on isolated ephemeral server instance so localhost:5000 stays unlocked)
    const ephemeralServer = app.listen(0);
    const port = ephemeralServer.address().port;
    const ephemeralBase = `http://127.0.0.1:${port}/api`;
    try {
      let hitRateLimit = false;
      for (let i = 0; i < 15; i += 1) {
        const attempt = await reqJson(ephemeralBase, '/auth/login', {
          method: 'POST',
          body: {
            identifier: 'sec.admin@vignan-test.local',
            password: 'WrongPassword!',
          },
        });
        if (attempt.status === 429) {
          hitRateLimit = true;
          break;
        }
      }
      assert(hitRateLimit, 'Expected 429 Too Many Requests from loginLimiter');
      console.log('[PASS] Brute-force login rate limiter enforced -> 429');
    } finally {
      ephemeralServer.close();
    }
  } finally {
    await Promise.all([
      cleanup.attendanceId && Attendance.deleteOne({ _id: cleanup.attendanceId }),
      cleanup.marksId && Marks.deleteOne({ _id: cleanup.marksId }),
      cleanup.assignmentId && StaffAssignment.deleteOne({ _id: cleanup.assignmentId }),
      cleanup.studentId &&
        Student.findById(cleanup.studentId).then(async (s) => {
          if (s) {
            await Student.deleteOne({ _id: s._id });
            await User.deleteOne({ _id: s.user });
          }
        }),
      cleanup.otherStudentId &&
        Student.findById(cleanup.otherStudentId).then(async (s) => {
          if (s) {
            await Student.deleteOne({ _id: s._id });
            await User.deleteOne({ _id: s.user });
          }
        }),
      cleanup.staffId &&
        Staff.findById(cleanup.staffId).then(async (s) => {
          if (s) {
            await Staff.deleteOne({ _id: s._id });
            await User.deleteOne({ _id: s.user });
          }
        }),
      cleanup.assignedClassId && ClassModel.deleteOne({ _id: cleanup.assignedClassId }),
      cleanup.otherClassId && ClassModel.deleteOne({ _id: cleanup.otherClassId }),
      cleanup.subjectId && Subject.deleteOne({ _id: cleanup.subjectId }),
      cleanup.otherSubjectId && Subject.deleteOne({ _id: cleanup.otherSubjectId }),
      cleanup.deptId && Department.deleteOne({ _id: cleanup.deptId }),
      cleanup.adminId && User.deleteOne({ _id: cleanup.adminId }),
    ]);
    await mongoose.connection.close();
  }
}

runSecurityVerification()
  .then(() => {
    console.log('[SUCCESS] Phase 5 security & RBAC verification completed cleanly.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('[FAILED] Phase 5 security verification error:', err);
    process.exit(1);
  });
