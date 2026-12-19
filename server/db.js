const mongoose = require('mongoose');

async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('MONGODB_URI is required in production.');
    }
    console.warn('[database] MONGODB_URI is not set; using the development-only in-memory store. Data will reset when the server restarts.');
    return false;
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  console.log('[database] Connected to MongoDB.');
  return true;
}

module.exports = { connectDatabase };
