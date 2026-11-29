const mongoose = require('mongoose');

const classSchema = new mongoose.Schema(
  {
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department reference is required'],
    },
    year: {
      type: Number,
      required: [true, 'Academic year of study is required'],
      min: [1, 'Year must be at least 1'],
      max: [6, 'Year cannot exceed 6'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be at least 1'],
      max: [12, 'Semester cannot exceed 12'],
    },
    section: {
      type: String,
      required: [true, 'Section is required'],
      uppercase: true,
      trim: true,
      maxlength: [10, 'Section cannot exceed 10 characters'],
    },
    batch: {
      type: String,
      required: [true, 'Batch is required'],
      trim: true,
      maxlength: [20, 'Batch cannot exceed 20 characters'],
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
      maxlength: [20, 'Academic year cannot exceed 20 characters'],
    },
    classAdvisor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'classes',
  }
);

classSchema.index(
  { department: 1, year: 1, semester: 1, section: 1, batch: 1 },
  { unique: true }
);
classSchema.index({ department: 1, academicYear: 1, isActive: 1 });

module.exports = mongoose.model('Class', classSchema);
