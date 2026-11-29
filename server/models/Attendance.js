const mongoose = require('mongoose');

const ATTENDANCE_STATUSES = [
  'Present',
  'Absent',
  'Late',
  'Approved Leave',
  'Cancelled',
];

/**
 * Normalizes a Date value to 00:00:00.000 UTC so same-day uniqueness is enforced consistently.
 * @param {Date|string|number} value
 * @returns {Date|undefined}
 */
function normalizeAttendanceDate(value) {
  if (!value) return undefined;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Date(
    Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate())
  );
}

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student reference is required'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      required: [true, 'Staff reference is required'],
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      default: null,
    },
    date: {
      type: Date,
      required: [true, 'Attendance date is required'],
      set: normalizeAttendanceDate,
    },
    session: {
      type: String,
      required: [true, 'Class session is required'],
      trim: true,
      maxlength: [40, 'Session label cannot exceed 40 characters'],
    },
    status: {
      type: String,
      required: [true, 'Attendance status is required'],
      enum: {
        values: ATTENDANCE_STATUSES,
        message: `Status must be one of: ${ATTENDANCE_STATUSES.join(', ')}`,
      },
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [250, 'Remarks cannot exceed 250 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
    collection: 'attendance',
  }
);

// Prevent duplicate attendance records for the same student, subject, date, and session
attendanceSchema.index(
  { student: 1, subject: 1, date: 1, session: 1 },
  { unique: true }
);

// Commonly queried access paths
attendanceSchema.index({ subject: 1, date: -1, session: 1 });
attendanceSchema.index({ student: 1, date: -1 });
attendanceSchema.index({ staff: 1, date: -1 });
attendanceSchema.index({ class: 1, date: -1 });

module.exports = mongoose.model('Attendance', attendanceSchema);
module.exports.normalizeAttendanceDate = normalizeAttendanceDate;
module.exports.ATTENDANCE_STATUSES = ATTENDANCE_STATUSES;
