const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    if (!uri) {
      console.warn('⚠️  No MongoDB URI configured in environment. Skipping DB connection (development fallback).');
      return;
    }

    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 5000
    });
    console.log(`📡 MongoDB Connected Safely: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Database Connection Failed: ${error.message}`);
    console.warn('Continuing without database connection. Some features will be disabled until MongoDB is reachable.');
  }
};

module.exports = connectDB;