const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const { User } = require('../models');

/**
 * CLI helper to create an initial Administrator account locally without exposing public signup.
 * Usage: node scripts/seedAdmin.js "Admin Name" "admin@vignan.ac.in" "StrongPass123!"
 */
async function seedAdmin() {
  const [, , name, email, password] = process.argv;

  if (!name || !email || !password) {
    console.error(
      'Usage: node scripts/seedAdmin.js "<name>" "<email>" "<password>"'
    );
    process.exit(1);
  }

  const dbStatus = await connectDB();
  if (!dbStatus.connected) {
    console.error('Could not connect to MongoDB Atlas.');
    process.exit(1);
  }

  try {
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      console.log(`[Admin Seed] Account already exists for ${existing.email}`);
    } else {
      const admin = await User.create({
        name: name.trim(),
        email: email.toLowerCase().trim(),
        password,
        role: 'admin',
      });
      console.log(`[Admin Seed] Created admin account: ${admin.email}`);
    }
  } finally {
    await mongoose.connection.close();
  }
}

seedAdmin().catch((err) => {
  console.error('[Admin Seed] Failed:', err.message);
  process.exit(1);
});
