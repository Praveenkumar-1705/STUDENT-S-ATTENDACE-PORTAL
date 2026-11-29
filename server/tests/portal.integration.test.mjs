import { createRequire } from 'module';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const request = require('supertest');

const app = require('../app');
const { connectDB } = require('../config/db');
const env = require('../config/env');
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
const { createStudentWithUser } = require('../services/databaseService');

describe("Vignan's Students Portal — Phase 10 Backend Integration & Security Suite", () => {
  const ctx = {
    adminId: null,
    adminToken: null,
    deptId: null,
    subjectId: null,
    unassignedSubjectId: null,
    classId: null,
    otherClassId: null,
    staffId: null,
    staffToken: null,
    studentId: null,
    studentUserId: null,
    studentToken: null,
    otherStudentId: null,
    assignmentId: null,
    attendanceId: null,
    marksId: null,
  };

  beforeAll(async () => {
    const db = await connectDB();
    expect(db.connected).toBe(true);
    await syncAllIndexes();

    const adminUser = await User.create({
      name: 'Vitest Admin',
      email: 'vitest.admin@vignan-test.local',
      password: 'AdminPassword123!',
      role: 'admin',
    });
    ctx.adminId = adminUser._id;
  });

  afterAll(async () => {
    await Promise.all([
      Attendance.deleteMany({
        student: { $in: [ctx.studentId, ctx.otherStudentId].filter(Boolean) },
      }),
      Marks.deleteMany({
        student: { $in: [ctx.studentId, ctx.otherStudentId].filter(Boolean) },
      }),
      ctx.assignmentId && StaffAssignment.deleteOne({ _id: ctx.assignmentId }),
      ctx.studentId &&
        Student.findById(ctx.studentId).then(async (s) => {
          if (s) {
            await Student.deleteOne({ _id: s._id });
            await User.deleteOne({ _id: s.user });
          }
        }),
      ctx.otherStudentId &&
        Student.findById(ctx.otherStudentId).then(async (s) => {
          if (s) {
            await Student.deleteOne({ _id: s._id });
            await User.deleteOne({ _id: s.user });
          }
        }),
      ctx.staffId &&
        Staff.findById(ctx.staffId).then(async (s) => {
          if (s) {
            await Staff.deleteOne({ _id: s._id });
            await User.deleteOne({ _id: s.user });
          }
        }),
      ctx.classId && ClassModel.deleteOne({ _id: ctx.classId }),
      ctx.otherClassId && ClassModel.deleteOne({ _id: ctx.otherClassId }),
      ctx.subjectId && Subject.deleteOne({ _id: ctx.subjectId }),
      ctx.unassignedSubjectId && Subject.deleteOne({ _id: ctx.unassignedSubjectId }),
      ctx.deptId && Department.deleteOne({ _id: ctx.deptId }),
      ctx.adminId && User.deleteOne({ _id: ctx.adminId }),
      User.deleteOne({ email: 'vitest.rollback@vignan-test.local' }),
    ]);
    await mongoose.connection.close();
  });

  describe('Authentication & Cookie Security', () => {
    it('rejects unauthenticated access to protected routes with 401', async () => {
      const res = await request(app).get('/api/students');
      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('rejects public /api/auth/register attempts with 401', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Public User',
        email: 'public@vignan-test.local',
        password: 'Password123!',
        role: 'admin',
      });
      expect(res.status).toBe(401);
    });

    it('rejects empty login fields with 400 validation error', async () => {
      const res = await request(app).post('/api/auth/login').send({
        identifier: '',
        password: '',
      });
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('rejects invalid credentials with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        identifier: 'vitest.admin@vignan-test.local',
        password: 'WrongPassword!',
      });
      expect(res.status).toBe(401);
    });

    it('rejects expired JWT tokens with 401', async () => {
      const expiredToken = jwt.sign(
        { id: ctx.adminId, role: 'admin' },
        env.jwtSecret,
        { expiresIn: '-1s' }
      );
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);
      expect(res.status).toBe(401);
      expect(res.body.message).toMatch(/expired/i);
    });

    it('authenticates valid admin, sets HttpOnly JWT cookie + CSRF cookie, and hides password hash', async () => {
      const res = await request(app).post('/api/auth/login').send({
        identifier: 'vitest.admin@vignan-test.local',
        password: 'AdminPassword123!',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.password).toBeUndefined();
      expect(res.body.data.user.role).toBe('admin');

      const cookies = res.headers['set-cookie'] || [];
      const tokenCookie = cookies.find((c) => c.startsWith('token='));
      const csrfCookie = cookies.find((c) => c.startsWith('csrfToken='));
      expect(tokenCookie).toContain('HttpOnly');
      expect(csrfCookie).toBeTruthy();

      ctx.adminToken = res.body.data.token;
    });

    it('enforces double-submit CSRF protection for cookie-authenticated mutations', async () => {
      const loginRes = await request(app).post('/api/auth/login').send({
        identifier: 'vitest.admin@vignan-test.local',
        password: 'AdminPassword123!',
      });
      const cookies = loginRes.headers['set-cookie'];

      const missingCsrf = await request(app)
        .post('/api/departments')
        .set('Cookie', cookies)
        .send({ name: 'No CSRF Dept', code: 'NOCSRF' });
      expect(missingCsrf.status).toBe(403);

      const badCsrf = await request(app)
        .post('/api/departments')
        .set('Cookie', cookies)
        .set('X-CSRF-Token', 'bad-token')
        .send({ name: 'Bad CSRF Dept', code: 'BADCSRF' });
      expect(badCsrf.status).toBe(403);
    });

    it('clears token and csrfToken cookies on logout', async () => {
      const res = await request(app).post('/api/auth/logout');
      expect(res.status).toBe(200);
      const cookies = res.headers['set-cookie'] || [];
      expect(cookies.some((c) => c.startsWith('token=;'))).toBe(true);
      expect(cookies.some((c) => c.startsWith('csrfToken=;'))).toBe(true);
    });
  });

  describe('Admin Management & Database Constraints', () => {
    it('creates department, subjects, and classes via admin endpoints', async () => {
      const dept = await request(app)
        .post('/api/departments')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({ name: 'Vitest CSE', code: 'VT_CSE' });
      expect(dept.status).toBe(201);
      ctx.deptId = dept.body.data._id;

      const sub1 = await request(app)
        .post('/api/subjects')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({
          subjectName: 'Vitest Algorithms',
          subjectCode: 'VTCS301',
          department: ctx.deptId,
          semester: 5,
          credits: 4,
        });
      expect(sub1.status).toBe(201);
      ctx.subjectId = sub1.body.data._id;

      const sub2 = await request(app)
        .post('/api/subjects')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({
          subjectName: 'Vitest Unassigned',
          subjectCode: 'VTCS302',
          department: ctx.deptId,
          semester: 5,
          credits: 3,
        });
      expect(sub2.status).toBe(201);
      ctx.unassignedSubjectId = sub2.body.data._id;

      const cls1 = await request(app)
        .post('/api/classes')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({
          department: ctx.deptId,
          year: 3,
          semester: 5,
          section: 'A',
          batch: '2024-2028',
          academicYear: '2026-2027',
        });
      expect(cls1.status).toBe(201);
      ctx.classId = cls1.body.data._id;

      const cls2 = await request(app)
        .post('/api/classes')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({
          department: ctx.deptId,
          year: 3,
          semester: 5,
          section: 'B',
          batch: '2024-2028',
          academicYear: '2026-2027',
        });
      expect(cls2.status).toBe(201);
      ctx.otherClassId = cls2.body.data._id;
    });

    it('adds staff and students, updates student, and assigns staff', async () => {
      const staffRes = await request(app)
        .post('/api/staff')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({
          name: 'Vitest Faculty',
          email: 'vitest.staff@vignan-test.local',
          password: 'StaffPassword123!',
          employeeId: 'EMP_VT_01',
          department: ctx.deptId,
          designation: 'Associate Professor',
        });
      expect(staffRes.status).toBe(201);
      ctx.staffId = staffRes.body.data.staff._id;

      const stu1 = await request(app)
        .post('/api/students')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({
          name: 'Vitest Student 1',
          email: 'vitest.stu1@vignan-test.local',
          password: 'StudentPassword123!',
          rollNumber: 'VT_ROLL_01',
          department: ctx.deptId,
          class: ctx.classId,
          year: 3,
          section: 'A',
          semester: 5,
          batch: '2024-2028',
        });
      expect(stu1.status).toBe(201);
      ctx.studentId = stu1.body.data.student._id;
      ctx.studentUserId = stu1.body.data.user._id;

      const stu2 = await request(app)
        .post('/api/students')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({
          name: 'Vitest Student 2',
          email: 'vitest.stu2@vignan-test.local',
          password: 'StudentPassword123!',
          rollNumber: 'VT_ROLL_02',
          department: ctx.deptId,
          class: ctx.otherClassId,
          year: 3,
          section: 'B',
          semester: 5,
          batch: '2024-2028',
        });
      expect(stu2.status).toBe(201);
      ctx.otherStudentId = stu2.body.data.student._id;

      const updatedStu = await request(app)
        .put(`/api/students/${ctx.studentId}`)
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({ name: 'Vitest Student One Updated' });
      expect(updatedStu.status).toBe(200);
      expect(updatedStu.body.data.user.name).toBe('Vitest Student One Updated');

      const assign = await request(app)
        .post('/api/admin/assignments')
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({
          staff: ctx.staffId,
          subject: ctx.subjectId,
          class: ctx.classId,
          academicYear: '2026-2027',
        });
      expect(assign.status).toBe(201);
      ctx.assignmentId = assign.body.data._id;
    });

    it('rolls back User creation if Student transaction fails on duplicate rollNumber', async () => {
      await expect(
        createStudentWithUser({
          userData: {
            name: 'Rollback User',
            email: 'vitest.rollback@vignan-test.local',
            password: 'Password123!',
          },
          studentData: {
            rollNumber: 'VT_ROLL_01',
            department: ctx.deptId,
            class: ctx.classId,
            year: 3,
            section: 'A',
            semester: 5,
            batch: '2024-2028',
          },
        })
      ).rejects.toThrow();

      const leaked = await User.findOne({ email: 'vitest.rollback@vignan-test.local' });
      expect(leaked).toBeNull();
    });

    it('deactivates account and blocks login + existing JWT', async () => {
      const loginBefore = await request(app).post('/api/auth/login').send({
        identifier: 'VT_ROLL_01',
        password: 'StudentPassword123!',
        role: 'admin',
      });
      expect(loginBefore.status).toBe(200);
      expect(loginBefore.body.data.user.role).toBe('student');
      ctx.studentToken = loginBefore.body.data.token;

      const deactivate = await request(app)
        .patch(`/api/admin/users/${ctx.studentUserId}/status`)
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({ isActive: false });
      expect(deactivate.status).toBe(200);

      const blockedMe = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${ctx.studentToken}`);
      expect(blockedMe.status).toBe(403);

      const blockedLogin = await request(app).post('/api/auth/login').send({
        identifier: 'VT_ROLL_01',
        password: 'StudentPassword123!',
      });
      expect(blockedLogin.status).toBe(403);

      const reactivate = await request(app)
        .patch(`/api/admin/users/${ctx.studentUserId}/status`)
        .set('Authorization', `Bearer ${ctx.adminToken}`)
        .send({ isActive: true });
      expect(reactivate.status).toBe(200);
    });
  });

  describe('Staff Authorization, Attendance & Marks', () => {
    it('allows staff login via employeeId and viewing assigned classes', async () => {
      const login = await request(app).post('/api/auth/login').send({
        identifier: 'EMP_VT_01',
        password: 'StaffPassword123!',
      });
      expect(login.status).toBe(200);
      expect(login.body.data.user.role).toBe('staff');
      ctx.staffToken = login.body.data.token;

      const assignments = await request(app)
        .get('/api/staff/assignments')
        .set('Authorization', `Bearer ${ctx.staffToken}`);
      expect(assignments.status).toBe(200);
      expect(assignments.body.data.length).toBe(1);
    });

    it('marks attendance, blocks duplicates (409), and rejects unassigned subjects/classes (403)', async () => {
      const mark = await request(app)
        .post('/api/attendance')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({
          subject: ctx.subjectId,
          class: ctx.classId,
          date: '2026-11-28',
          session: 'Period 1',
          entries: [{ studentId: ctx.studentId, status: 'Present' }],
        });
      expect(mark.status).toBe(201);
      ctx.attendanceId = mark.body.data[0]._id;

      const dup = await request(app)
        .post('/api/attendance')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({
          subject: ctx.subjectId,
          class: ctx.classId,
          date: '2026-11-28',
          session: 'Period 1',
          student: ctx.studentId,
          status: 'Absent',
        });
      expect(dup.status).toBe(409);

      const unassignedSub = await request(app)
        .post('/api/attendance')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({
          subject: ctx.unassignedSubjectId,
          date: '2026-11-28',
          session: 'Period 2',
          student: ctx.studentId,
          status: 'Present',
        });
      expect(unassignedSub.status).toBe(403);

      const unassignedCls = await request(app)
        .post('/api/attendance')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({
          subject: ctx.subjectId,
          class: ctx.otherClassId,
          date: '2026-11-28',
          session: 'Period 3',
          student: ctx.otherStudentId,
          status: 'Present',
        });
      expect(unassignedCls.status).toBe(403);
    });

    it('enters examination marks, validates marksObtained <= maxMarks, and blocks admin routes for staff', async () => {
      const marks = await request(app)
        .post('/api/marks')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({
          subject: ctx.subjectId,
          examinationType: 'Mid-1',
          maxMarks: 30,
          entries: [{ studentId: ctx.studentId, marksObtained: 27 }],
        });
      expect(marks.status).toBe(201);
      ctx.marksId = marks.body.data[0]._id;

      const invalidMarks = await request(app)
        .post('/api/marks')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({
          subject: ctx.subjectId,
          examinationType: 'Mid-2',
          maxMarks: 30,
          student: ctx.studentId,
          marksObtained: 45,
        });
      expect(invalidMarks.status).toBe(400);

      const adminRoute = await request(app)
        .get('/api/admin/dashboard')
        .set('Authorization', `Bearer ${ctx.staffToken}`);
      expect(adminRoute.status).toBe(403);
    });
  });

  describe('Student Isolation, Policy Calculation & Rate Limiting', () => {
    it('lets student view own profile, attendance (with leave/cancelled policy), and marks', async () => {
      const leaveRes = await request(app)
        .post('/api/attendance')
        .set('Authorization', `Bearer ${ctx.staffToken}`)
        .send({
          subject: ctx.subjectId,
          class: ctx.classId,
          date: '2026-11-29',
          session: 'Period 2',
          student: ctx.studentId,
          status: 'Approved Leave',
        });
      expect(leaveRes.status).toBe(201);

      const [profile, att, marks, dash] = await Promise.all([
        request(app)
          .get(`/api/students/${ctx.studentId}`)
          .set('Authorization', `Bearer ${ctx.studentToken}`),
        request(app)
          .get('/api/attendance')
          .set('Authorization', `Bearer ${ctx.studentToken}`),
        request(app)
          .get('/api/marks')
          .set('Authorization', `Bearer ${ctx.studentToken}`),
        request(app)
          .get('/api/students/dashboard')
          .set('Authorization', `Bearer ${ctx.studentToken}`),
      ]);

      expect(profile.status).toBe(200);
      expect(att.status).toBe(200);
      expect(att.body.data.length).toBe(2);
      expect(marks.status).toBe(200);
      expect(marks.body.data.length).toBe(1);
      expect(dash.status).toBe(200);
      expect(dash.body.data.attendance.overall.eligibleClasses).toBe(1);
      expect(dash.body.data.attendance.overall.approvedLeaveCount).toBe(1);
      expect(dash.body.data.attendance.overall.overallPercentage).toBe(100);

      const updateName = await request(app)
        .patch('/api/auth/me')
        .set('Authorization', `Bearer ${ctx.studentToken}`)
        .send({ name: 'Vitest Student Self Updated', role: 'admin' });
      expect(updateName.status).toBe(200);
      expect(updateName.body.data.user.name).toBe('Vitest Student Self Updated');
      expect(updateName.body.data.user.role).toBe('student');
    });

    it('blocks student IDOR attempts and attendance/marks modifications (403)', async () => {
      const [otherProfile, otherSummary, editAtt, editMark] = await Promise.all([
        request(app)
          .get(`/api/students/${ctx.otherStudentId}`)
          .set('Authorization', `Bearer ${ctx.studentToken}`),
        request(app)
          .get(`/api/attendance/summary/${ctx.otherStudentId}`)
          .set('Authorization', `Bearer ${ctx.studentToken}`),
        request(app)
          .put(`/api/attendance/${ctx.attendanceId}`)
          .set('Authorization', `Bearer ${ctx.studentToken}`)
          .send({ status: 'Absent' }),
        request(app)
          .put(`/api/marks/${ctx.marksId}`)
          .set('Authorization', `Bearer ${ctx.studentToken}`)
          .send({ marksObtained: 30 }),
      ]);

      expect(otherProfile.status).toBe(403);
      expect(otherSummary.status).toBe(403);
      expect(editAtt.status).toBe(403);
      expect(editMark.status).toBe(403);
    });

    it('supports single-use password reset token and invalidates prior JWT', async () => {
      const userDoc = await User.findById(ctx.studentUserId);
      const rawToken = userDoc.createPasswordResetToken(15);
      await userDoc.save({ validateBeforeSave: false });

      const resetRes = await request(app)
        .post(`/api/auth/reset-password/${rawToken}`)
        .send({ newPassword: 'ResetPassword789!' });
      expect(resetRes.status).toBe(200);

      const reuseRes = await request(app)
        .post(`/api/auth/reset-password/${rawToken}`)
        .send({ newPassword: 'ReusePassword999!' });
      expect(reuseRes.status).toBe(400);

      const staleJwt = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${ctx.studentToken}`);
      expect(staleJwt.status).toBe(401);
    });

    it('checks CORS headers (allow listed, block unlisted) and login rate limiting (429)', async () => {
      const corsRes = await request(app)
        .get('/api/health')
        .set('Origin', env.clientUrl);
      expect(corsRes.headers['access-control-allow-origin']).toBe(env.clientUrl);

      const blockedCors = await request(app)
        .get('/api/health')
        .set('Origin', 'https://malicious-site.example.com');
      expect(blockedCors.status).toBe(403);

      let hit429 = false;
      for (let i = 0; i < 14; i += 1) {
        const res = await request(app).post('/api/auth/login').send({
          identifier: 'vitest.admin@vignan-test.local',
          password: 'BadPassword!',
        });
        if (res.status === 429) {
          hit429 = true;
          break;
        }
      }
      expect(hit429).toBe(true);
    });
  });
});
