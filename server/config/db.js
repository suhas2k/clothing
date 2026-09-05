const mongoose = require('mongoose');

let memoryServerInstance = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/buniq_clothing';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 2000,
    });
    console.log(`[MongoDB] Connected successfully to: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (initialErr) {
    if (process.env.NODE_ENV !== 'production') {
      try {
        console.log(`[MongoDB] Initializing local MongoDB engine for B-UNIQ...`);
        const { MongoMemoryServer } = require('mongodb-memory-server');

        memoryServerInstance = await MongoMemoryServer.create({
          instance: {
            dbName: 'buniq_clothing'
          }
        });

        const fallbackUri = memoryServerInstance.getUri('buniq_clothing');
        const conn = await mongoose.connect(fallbackUri);
        console.log(`[MongoDB] Connected successfully to engine at: ${fallbackUri}`);
        return conn;
      } catch (fallbackErr) {
        console.error(`[MongoDB] Fatal: Failed to initialize fallback MongoDB engine:`, fallbackErr);
        throw fallbackErr;
      }
    } else {
      throw initialErr;
    }
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
  }
};

module.exports = { connectDB, disconnectDB };
