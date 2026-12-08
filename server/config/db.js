import mongoose from 'mongoose';

let dbConnected = false;
let lastDbError = null;

export const connectDB = async () => {
  let uri = (process.env.MONGODB_URI || '').trim();

  if (!uri || uri.includes('<username>') || uri.includes('<password>') || uri.includes('<db_password>') || uri.includes('APNA_PASSWORD_YAHAN_LIKHEIN') || uri.includes('PASTE_PASSWORD_HERE')) {
    dbConnected = false;
    lastDbError = 'MONGODB_URI is not configured in server/.env';
    console.warn('⚠️  [MongoDB Atlas] MONGODB_URI not configured yet. Please add your Atlas URI to server/.env');
    return false;
  }

  // Auto-strip accidental < > brackets around the password if present
  uri = uri.replace(/^(mongodb\+srv:\/\/[^:]+:)<([^>@]+)>(@)/, '$1$2$3');

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000
    });
    dbConnected = true;
    lastDbError = null;
    console.log(`✅ [MongoDB Atlas] Connected successfully to database: ${mongoose.connection.name}`);
    return true;
  } catch (error) {
    dbConnected = false;
    lastDbError = error.message;
    console.error('❌ [MongoDB Atlas] Connection failed:', error.message);
    return false;
  }
};

export const getDbStatus = () => ({
  connected: dbConnected && mongoose.connection.readyState === 1,
  readyState: mongoose.connection.readyState,
  databaseName: mongoose.connection.name || null,
  host: mongoose.connection.host || null,
  error: lastDbError
});
