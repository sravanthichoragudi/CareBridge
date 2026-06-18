require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
if (!uri) {
  console.error('No MongoDB URI found');
  process.exit(1);
}

async function run() {
  await mongoose.connect(uri);
  const email = 'admin@hospital.com';
  const password = 'password';
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  console.log('user', !!user, user?.email, user?.password?.slice(0, 20));
  if (!user) {
    console.error('User missing');
    process.exit(1);
  }
  const valid = await user.comparePassword(password);
  console.log('comparePassword', valid);
  process.exit(valid ? 0 : 2);
}

run().catch(err => { console.error(err); process.exit(1); });
