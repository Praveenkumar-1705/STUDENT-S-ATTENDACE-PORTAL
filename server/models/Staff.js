const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      unique: true,
    },
    employeeId: {
      type: String,
      required: [true, 'Employee ID is required'],
      unique: true,
      uppercase: true,
      trim: true,
      maxlength: [30, 'Employee ID cannot exceed 30 characters'],
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department reference is required'],
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true,
      maxlength: [80, 'Designation cannot exceed 80 characters'],
    },
  },
  {
    timestamps: true,
    collection: 'staff',
  }
);

staffSchema.index({ department: 1, designation: 1 });

module.exports = mongoose.model('Staff', staffSchema);
