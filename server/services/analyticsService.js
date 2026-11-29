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
 * Computes dashboard metrics for a faculty member.
 */
async function getStaffDashboardStats(staffId) {
  const objectId = new mongoose.Types.ObjectId(staffId);

  const [staff, assignments, recentSessions, subjectBreakdown] = await Promise.all([
    Staff.findById(staffId)
      .populate('user', 'name email')
      .populate('department', 'name code')
      .lean(),
    StaffAssignment.find({ staff: objectId, isActive: true })
      .populate('subject', 'subjectCode subjectName semester')
      .populate('class', 'year semester section batch academicYear')
      .lean(),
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

  return {
    staff,
    summary: {
      assignedSectionsCount: assignments.length,
      subjectsCount: new Set(assignments.map((a) => String(a.subject?._id))).size,
    },
    assignments,
    subjectBreakdown,
    recentSessions,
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
  getAdminDashboardStats,
};
