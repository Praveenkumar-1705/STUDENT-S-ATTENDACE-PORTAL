const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [30, 'Roll number cannot exceed 30 characters'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department reference is required'],
    },
    class: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Class',
      default: null,
    },
    year: {
      type: Number,
      required: [true, 'Year is required'],
      min: [1, 'Year must be at least 1'],
      max: [6, 'Year cannot exceed 6'],
    },
    section: {
      type: String,
      required: [true, 'Section is required'],
      uppercase: true,
      trim: true,
      maxlength: [10, 'Section cannot exceed 10 characters'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [12, 'Semester cannot exceed 12'],
    },
    batch: {
      type: String,
      required: [true, 'Batch is required'],
      trim: true,
      maxlength: [20, 'Batch cannot exceed 20 characters'],
    },
  },
  {
    timestamps: true,
    collection: 'students',
  }
);

studentSchema.index({ department: 1, year: 1, semester: 1, section: 1 });
studentSchema.index({ batch: 1 });
studentSchema.index({ class: 1 });

module.exports = mongoose.model('Student', studentSchema);
