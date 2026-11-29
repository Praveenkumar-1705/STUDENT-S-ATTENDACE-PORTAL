const Attendance = require('./Attendance');
const ClassModel = require('./Class');
const Department = require('./Department');
const Marks = require('./Marks');
const Staff = require('./Staff');
const StaffAssignment = require('./StaffAssignment');
const Student = require('./Student');
const Subject = require('./Subject');
const User = require('./User');

const ALL_MODELS = [
  User,
  Department,
  ClassModel,
  Student,
  Staff,
  Subject,
  Attendance,
  Marks,
  StaffAssignment,
];

/**
 * Ensures all Mongoose model collections and indexes are synchronized in MongoDB Atlas.
 * @returns {Promise<string[]>} List of synchronized collection names.
 */
async function syncAllIndexes() {
  await Promise.all(ALL_MODELS.map((model) => model.createCollection()));
  await Promise.all(ALL_MODELS.map((model) => model.syncIndexes()));
  return ALL_MODELS.map((model) => model.collection.collectionName);
}

module.exports = {
  User,
  Student,
  Staff,
  Department,
  Subject,
  Class: ClassModel,
  Attendance,
  Marks,
  StaffAssignment,
  ALL_MODELS,
  syncAllIndexes,
};
