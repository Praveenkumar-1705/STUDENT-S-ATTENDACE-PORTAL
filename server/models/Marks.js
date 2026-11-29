const mongoose = require('mongoose');

const EXAM_TYPES = [
  'Mid-1',
  'Mid-2',
  'Assignment',
  'Lab Internal',
  'Semester End',
  'Quiz',
];

const marksSchema = new mongoose.Schema(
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
    examinationType: {
      type: String,
      required: [true, 'Examination type is required'],
      trim: true,
      enum: {
        values: EXAM_TYPES,
        message: `Examination type must be one of: ${EXAM_TYPES.join(', ')}`,
      },
    },
    marksObtained: {
      type: Number,
      required: [true, 'Marks obtained is required'],
      min: [0, 'Marks obtained cannot be negative'],
    },
    maxMarks: {
      type: Number,
      required: [true, 'Maximum marks is required'],
      min: [1, 'Maximum marks must be at least 1'],
    },
    enteredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Staff',
      default: null,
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
    collection: 'marks',
  }
);

marksSchema.pre('validate', function validateMarksRange() {
  if (
    typeof this.marksObtained === 'number' &&
    typeof this.maxMarks === 'number' &&
    this.marksObtained > this.maxMarks
  ) {
    this.invalidate(
      'marksObtained',
      `Marks obtained (${this.marksObtained}) cannot exceed maxMarks (${this.maxMarks})`
    );
  }
});

// Prevent duplicate examination mark records for the same student, subject, and examination
marksSchema.index(
  { student: 1, subject: 1, examinationType: 1 },
  { unique: true }
);

// Commonly queried access paths
marksSchema.index({ subject: 1, examinationType: 1 });
marksSchema.index({ student: 1 });

module.exports = mongoose.model('Marks', marksSchema);
module.exports.EXAM_TYPES = EXAM_TYPES;
