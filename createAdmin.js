require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

async function createAdmin() {
  await mongoose.connect(process.env.MONGO_URI);
  
  const existing = await User.findOne({ email: 'admin@luminary.com' });
  if (existing) {
    console.log('Admin already exists!');
    process.exit();
  }

  const hashedPassword = await bcrypt.hash('admin123', 10);
  const admin = new User({
    name: 'Admin',
    email: 'admin@luminary.com',
    password: hashedPassword,
    role: 'admin'
  });

  await admin.save();
  console.log('✅ Admin created! Email: admin@luminary.com | Password: admin123');
  process.exit();
}

createAdmin();