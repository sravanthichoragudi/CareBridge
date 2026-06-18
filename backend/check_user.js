require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

if (!uri) {
  console.error('No MongoDB URI found in env.');
  process.exit(1);
}

mongoose.connect(uri)
  .then(async () => {
    const users = await User.find({ email: { $in: ['admin@hospital.com', 'demo@patient.com'] } }).select('+password').lean();
    console.log(JSON.stringify(users, null, 2));
    process.exit(0);
  })
  .catch((err) => {
    console.error('DB error:', err.message || err);
    process.exit(1);
  });
