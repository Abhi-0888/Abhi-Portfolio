const mongoose = require('mongoose');

const connectDB = async () => {
  let uri = process.env.MONGODB_URI;

  if (!uri) {
    console.warn('MONGODB_URI not set; skipping DB connection (startup continues).');
    return false;
  }

  // Optimize: Replace localhost with 127.0.0.1 to avoid Node 17+ IPv6 lookup delays
  if (uri.includes('localhost')) {
    uri = uri.replace('localhost', '127.0.0.1');
  }

  try {
    console.log('Connecting to MongoDB...');
    const start = Date.now();
    const conn = await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      family: 4 // Force IPv4
    });
    console.log(`MongoDB Connected: ${conn.connection.host} (took ${Date.now() - start}ms)`);
    return true;
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    return false;
  }
};

module.exports = connectDB;

