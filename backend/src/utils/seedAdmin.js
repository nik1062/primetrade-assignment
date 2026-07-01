// Run with: npm run seed:admin
// Creates (or confirms) an admin account using ADMIN_EMAIL / ADMIN_PASSWORD from .env
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const run = async () => {
  await connectDB();

  const email = process.env.ADMIN_EMAIL || 'admin@primetrade.ai';
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';

  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`[Seed] Admin already exists: ${email}`);
  } else {
    await User.create({ name: 'Admin', email, password, role: 'admin' });
    console.log(`[Seed] Admin created: ${email} / ${password}`);
  }

  await mongoose.disconnect();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
