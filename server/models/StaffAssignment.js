const mongoose = require('mongoose');

const staffAssignmentSchema = new mongoose.Schema(
  {
    staff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      required: [true, 'Staff reference is required'],
    },
    subject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subject',
      required: [true, 'Subject reference is required'],
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      required: [true, 'Class reference is required'],
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
      maxlength: [20, 'Academic year cannot exceed 20 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'staffassignments',
  }
);

staffAssignmentSchema.index(
  { staff: 1, subject: 1, class: 1, academicYear: 1 },
  { unique: true }
);
staffAssignmentSchema.index({ staff: 1, academicYear: 1, isActive: 1 });
staffAssignmentSchema.index({ class: 1, academicYear: 1 });
staffAssignmentSchema.index({ subject: 1, academicYear: 1 });

module.exports = mongoose.model('StaffAssignment', staffAssignmentSchema);
