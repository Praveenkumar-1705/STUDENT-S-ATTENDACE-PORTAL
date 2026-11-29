const mongoose = require('mongoose');
const {
  Attendance,
  Class: ClassModel,
  Department,
  Marks,
  Staff,
  StaffAssignment,
  Student,
  Subject,
} = require('../models');
const { normalizeAttendanceDate } = require('../models/Attendance');

/**
 * Computes overall and subject-wise attendance breakdown for a single student.
 */
async function getStudentAttendanceSummary(studentId) {
  const objectId = new mongoose.Types.ObjectId(studentId);

  const subjectWise = await Attendance.aggregate([
    { $match: { student: objectId } },
    {
      $group: {
        _id: '$subject',
        totalSessions: { $sum: 1 },
        presentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] },
        },
        lateCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] },
        },
        absentCount: {
          $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] },
        },
      },
    },
    {
      $lookup: {
        from: 'subjects',
        localField: '_id',
        foreignField: '_id',
        as: 'subjectInfo',
      },
    },
    { $unwind: '$subjectInfo' },
    {
      $project: {
        _id: 0,
        subjectId: '$_id',
        subjectCode: '$subjectInfo.subjectCode',
        subjectName: '$subjectInfo.subjectName',
        credits: '$subjectInfo.credits',
        totalSessions: 1,
        presentCount: 1,
        lateCount: 1,
        absentCount: 1,
        attendedCount: { $add: ['$presentCount', '$lateCount'] },
        percentage: {
          $cond: [
            { $gt: ['$totalSessions', 0] },
            {
              $round: [
                {
                  $multiply: [
                    {
                      $divide: [
                        { $add: ['$presentCount', '$lateCount'] },
                        '$totalSessions',
                      ],
                    },
                    100,
                  ],
                },
                2,
              ],
            },
            0,
          ],
        },
      },
    },
    { $sort: { subjectCode: 1 } },
  ]);

  const totals = subjectWise.reduce(
    (acc, item) => {
      acc.totalSessions += item.totalSessions;
      acc.attendedCount += item.attendedCount;
      acc.presentCount += item.presentCount;
      acc.lateCount += item.lateCount;
      acc.absentCount += item.absentCount;
      return acc;
    },
    {
      totalSessions: 0,
      attendedCount: 0,
      presentCount: 0,
      lateCount: 0,
      absentCount: 0,
    }
  );

  const overallPercentage =
    totals.totalSessions > 0
      ? Number(((totals.attendedCount / totals.totalSessions) * 100).toFixed(2))
      : 0;

  return {
    overall: {
      ...totals,
      overallPercentage,
      eligible: overallPercentage >= 75,
    },
    subjects: subjectWise,
  };
}

/**
 * Computes dashboard metrics for a student.
 */
async function getStudentDashboardStats(studentId) {
  const [student, attendanceSummary, marksRecords, recentAttendance] = await Promise.all([
    Student.findById(studentId)
      .populate('user', 'name email')
      .populate('department', 'name code')
      .populate('class', 'year semester section batch academicYear')
      .lean(),
    getStudentAttendanceSummary(studentId),
    Marks.find({ student: studentId })
      .populate('subject', 'subjectCode subjectName credits')
      .sort('-createdAt')
      .lean(),
    Attendance.find({ student: studentId })
      .populate('subject', 'subjectCode subjectName')
      .sort('-date -createdAt')
      .limit(10)
      .lean(),
  ]);

  return {
    student,
    attendance: attendanceSummary,
    marks: marksRecords,
    recentAttendance,
  };
}

/**
 * Computes comprehensive dashboard metrics, today's attendance, and completion status for a staff member.
 */
async function getStaffDashboardStats(staffId) {
  const objectId = new mongoose.Types.ObjectId(staffId);
  const todayUtc = normalizeAttendanceDate(new Date());

  const [staff, assignments] = await Promise.all([
    Staff.findById(staffId)
      .populate('user', 'name email')
      .populate('department', 'name code')
      .lean(),
    StaffAssignment.find({ staff: objectId, isActive: true })
      .populate({
        path: 'subject',
        select: 'subjectCode subjectName semester credits department',
        populate: { path: 'department', select: 'name code' },
      })
      .populate({
        path: 'class',
        select: 'year semester section batch academicYear department',
        populate: { path: 'department', select: 'name code' },
      })
      .lean(),
  ]);

  const assignedClassIds = [
    ...new Set(assignments.map((a) => a.class?._id).filter(Boolean).map(String)),
  ].map((id) => new mongoose.Types.ObjectId(id));

  const [totalStudents, todayRecords, recentSessions, subjectBreakdown] =
    await Promise.all([
      assignedClassIds.length > 0
        ? Student.countDocuments({ class: { $in: assignedClassIds } })
        : 0,
      Attendance.aggregate([
        { $match: { staff: objectId, date: todayUtc } },
        {
          $group: {
            _id: { subject: '$subject', class: '$class' },
            recordsMarked: { $sum: 1 },
            attendedCount: {
              $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
            },
            sessions: { $addToSet: '$session' },
          },
        },
      ]),
      Attendance.aggregate([
        { $match: { staff: objectId } },
        {
          $group: {
            _id: { date: '$date', session: '$session', subject: '$subject' },
            totalMarked: { $sum: 1 },
            presentCount: {
              $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
            },
          },
        },
        { $sort: { '_id.date': -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'subjects',
            localField: '_id.subject',
            foreignField: '_id',
            as: 'subjectInfo',
          },
        },
        { $unwind: '$subjectInfo' },
        {
          $project: {
            _id: 0,
            date: '$_id.date',
            session: '$_id.session',
            subjectCode: '$subjectInfo.subjectCode',
            subjectName: '$subjectInfo.subjectName',
            totalMarked: 1,
            presentCount: 1,
          },
        },
      ]),
      Attendance.aggregate([
        { $match: { staff: objectId } },
        {
          $group: {
            _id: '$subject',
            total: { $sum: 1 },
            attended: {
              $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
            },
          },
        },
        {
          $lookup: {
            from: 'subjects',
            localField: '_id',
            foreignField: '_id',
            as: 'subjectInfo',
          },
        },
        { $unwind: '$subjectInfo' },
        {
          $project: {
            _id: 0,
            subjectId: '$_id',
            subjectCode: '$subjectInfo.subjectCode',
            subjectName: '$subjectInfo.subjectName',
            totalRecords: '$total',
            attendanceRate: {
              $cond: [
                { $gt: ['$total', 0] },
                { $round: [{ $multiply: [{ $divide: ['$attended', '$total'] }, 100] }, 2] },
                0,
              ],
            },
          },
        },
      ]),
    ]);

  const todayMap = new Map(
    todayRecords.map((item) => [
      `${String(item._id.subject)}:${String(item._id.class)}`,
      item,
    ])
  );

  let todayTotal = 0;
  let todayAttended = 0;
  const todaySessionSet = new Set();

  for (const rec of todayRecords) {
    todayTotal += rec.recordsMarked;
    todayAttended += rec.attendedCount;
    for (const s of rec.sessions || []) {
      todaySessionSet.add(`${String(rec._id.subject)}:${String(rec._id.class)}:${s}`);
    }
  }

  const completionStatus = assignments.map((a) => {
    const key = `${String(a.subject?._id)}:${String(a.class?._id)}`;
    const match = todayMap.get(key);
    return {
      assignmentId: a._id,
      subject: a.subject,
      class: a.class,
      academicYear: a.academicYear,
      markedToday: Boolean(match),
      recordsToday: match?.recordsMarked || 0,
      sessionsToday: match?.sessions || [],
    };
  });

  const completedCount = completionStatus.filter((c) => c.markedToday).length;

  return {
    staff,
    summary: {
      assignedSectionsCount: assignments.length,
      subjectsCount: new Set(assignments.map((a) => String(a.subject?._id))).size,
      classesCount: assignedClassIds.length,
      totalStudents,
      completedTodayCount: completedCount,
      pendingTodayCount: Math.max(0, assignments.length - completedCount),
    },
    todayAttendance: {
      date: todayUtc,
      sessionsCount: todaySessionSet.size,
      recordsMarked: todayTotal,
      attendedCount: todayAttended,
      rate:
        todayTotal > 0 ? Number(((todayAttended / todayTotal) * 100).toFixed(2)) : 0,
    },
    completionStatus,
    assignments,
    subjectBreakdown,
    recentSessions,
  };
}

/**
 * Computes daily, subject-wise, class-wise, and student-wise attendance reports for a staff member.
 */
async function getStaffAttendanceReports(staffId, filters = {}) {
  const match = { staff: new mongoose.Types.ObjectId(staffId) };
  if (filters.subject) match.subject = new mongoose.Types.ObjectId(filters.subject);
  if (filters.class) match.class = new mongoose.Types.ObjectId(filters.class);
  if (filters.startDate || filters.endDate) {
    match.date = {};
    if (filters.startDate) match.date.$gte = normalizeAttendanceDate(filters.startDate);
    if (filters.endDate) match.date.$lte = normalizeAttendanceDate(filters.endDate);
  }

  const rateExpr = {
    $cond: [
      { $gt: ['$total', 0] },
      { $round: [{ $multiply: [{ $divide: ['$attended', '$total'] }, 100] }, 2] },
      0,
    ],
  };

  const [daily, subjectWise, classWise, studentWise] = await Promise.all([
    Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$date',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
          attended: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } },
        },
      },
      { $project: { _id: 0, date: '$_id', total: 1, present: 1, late: 1, absent: 1, attended: 1, percentage: rateExpr } },
      { $sort: { date: -1 } },
      { $limit: 30 },
    ]),
    Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$subject',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
          attended: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'subjects', localField: '_id', foreignField: '_id', as: 'sub' } },
      { $unwind: '$sub' },
      {
        $project: {
          _id: 0,
          subjectId: '$_id',
          subjectCode: '$sub.subjectCode',
          subjectName: '$sub.subjectName',
          total: 1,
          present: 1,
          late: 1,
          absent: 1,
          percentage: rateExpr,
        },
      },
      { $sort: { subjectCode: 1 } },
    ]),
    Attendance.aggregate([
      { $match: { ...match, class: { $ne: null } } },
      {
        $group: {
          _id: '$class',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
          attended: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'classes', localField: '_id', foreignField: '_id', as: 'cls' } },
      { $unwind: '$cls' },
      { $lookup: { from: 'departments', localField: 'cls.department', foreignField: '_id', as: 'dept' } },
      { $unwind: { path: '$dept', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          _id: 0,
          classId: '$_id',
          departmentCode: '$dept.code',
          year: '$cls.year',
          semester: '$cls.semester',
          section: '$cls.section',
          batch: '$cls.batch',
          total: 1,
          present: 1,
          late: 1,
          absent: 1,
          percentage: rateExpr,
        },
      },
      { $sort: { year: 1, semester: 1, section: 1 } },
    ]),
    Attendance.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$student',
          total: { $sum: 1 },
          present: { $sum: { $cond: [{ $eq: ['$status', 'Present'] }, 1, 0] } },
          late: { $sum: { $cond: [{ $eq: ['$status', 'Late'] }, 1, 0] } },
          absent: { $sum: { $cond: [{ $eq: ['$status', 'Absent'] }, 1, 0] } },
          attended: { $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] } },
        },
      },
      { $lookup: { from: 'students', localField: '_id', foreignField: '_id', as: 'stu' } },
      { $unwind: '$stu' },
      { $lookup: { from: 'users', localField: 'stu.user', foreignField: '_id', as: 'usr' } },
      { $unwind: '$usr' },
      {
        $project: {
          _id: 0,
          studentId: '$_id',
          rollNumber: '$stu.rollNumber',
          name: '$usr.name',
          year: '$stu.year',
          section: '$stu.section',
          total: 1,
          present: 1,
          late: 1,
          absent: 1,
          percentage: rateExpr,
        },
      },
      { $sort: { rollNumber: 1 } },
    ]),
  ]);

  return {
    daily,
    subjectWise,
    classWise,
    studentWise,
  };
}

/**
 * Computes institutional dashboard metrics for administrators.
 */
async function getAdminDashboardStats() {
  const [
    totalStudents,
    totalStaff,
    totalDepartments,
    totalSubjects,
    totalClasses,
    overallAttendanceAgg,
    departmentAttendance,
    lowAttendanceStudents,
  ] = await Promise.all([
    Student.countDocuments(),
    Staff.countDocuments(),
    Department.countDocuments({ isActive: true }),
    Subject.countDocuments({ isActive: true }),
    ClassModel.countDocuments({ isActive: true }),
    Attendance.aggregate([
      {
        $group: {
          _id: null,
          totalRecords: { $sum: 1 },
          attendedCount: {
            $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
          },
        },
      },
    ]),
    Attendance.aggregate([
      {
        $lookup: {
          from: 'students',
          localField: 'student',
          foreignField: '_id',
          as: 'studentInfo',
        },
      },
      { $unwind: '$studentInfo' },
      {
        $group: {
          _id: '$studentInfo.department',
          total: { $sum: 1 },
          attended: {
            $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
          },
        },
      },
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'deptInfo',
        },
      },
      { $unwind: '$deptInfo' },
      {
        $project: {
          _id: 0,
          departmentId: '$_id',
          code: '$deptInfo.code',
          name: '$deptInfo.name',
          totalRecords: '$total',
          attendanceRate: {
            $cond: [
              { $gt: ['$total', 0] },
              { $round: [{ $multiply: [{ $divide: ['$attended', '$total'] }, 100] }, 2] },
              0,
            ],
          },
        },
      },
      { $sort: { code: 1 } },
    ]),
    Attendance.aggregate([
      {
        $group: {
          _id: '$student',
          total: { $sum: 1 },
          attended: {
            $sum: { $cond: [{ $in: ['$status', ['Present', 'Late']] }, 1, 0] },
          },
        },
      },
      {
        $project: {
          rate: {
            $cond: [
              { $gt: ['$total', 0] },
              { $multiply: [{ $divide: ['$attended', '$total'] }, 100] },
              0,
            ],
          },
        },
      },
      { $match: { rate: { $lt: 75 } } },
      { $count: 'count' },
    ]),
  ]);

  const attSummary = overallAttendanceAgg[0] || { totalRecords: 0, attendedCount: 0 };
  const campusAttendanceRate =
    attSummary.totalRecords > 0
      ? Number(((attSummary.attendedCount / attSummary.totalRecords) * 100).toFixed(2))
      : 0;

  return {
    counts: {
      students: totalStudents,
      staff: totalStaff,
      departments: totalDepartments,
      subjects: totalSubjects,
      classes: totalClasses,
      lowAttendanceStudents: lowAttendanceStudents[0]?.count || 0,
    },
    campusAttendanceRate,
    departmentAttendance,
  };
}

module.exports = {
  getStudentAttendanceSummary,
  getStudentDashboardStats,
  getStaffDashboardStats,
  getStaffAttendanceReports,
  getAdminDashboardStats,
};
