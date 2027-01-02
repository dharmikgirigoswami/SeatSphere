import mongoose from 'mongoose';

let connectionPromise = null;
let lastConnectionError = null;

function sanitizeErrorMessage(err) {
  const raw = err?.message || 'Database connection failed.';
  const redacted = raw.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb$1://***:***@');
  if (/SSL alert number 80|tlsv1 alert internal error/i.test(redacted)) {
    return 'MongoDB Atlas rejected the TLS handshake (SSL alert 80). Verify your current public IP (or Cloudflare WARP/VPN egress IP) is whitelisted in Atlas Network Access.';
  }
  return redacted;
}

function getMongoUri() {
  return (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim();
}

export function isDatabaseConfigured() {
  const uri = getMongoUri();
  return /^mongodb(\+srv)?:\/\/.+/i.test(uri) && !/<db_password>|YOUR_ACTUAL_DB_PASSWORD/i.test(uri);
}

const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1500;

export async function connectDB() {
  const uri = getMongoUri();
  const dbName = (process.env.MONGODB_DB_NAME || 'seatsphere').trim();

  if (!uri) {
    lastConnectionError = 'MONGODB_URI is not configured in backend/.env.';
    return { connected: false, configured: false, reason: lastConnectionError };
  }

  if (/<db_password>|YOUR_ACTUAL_DB_PASSWORD/i.test(uri)) {
    lastConnectionError = 'Replace <db_password> in backend/.env with your actual MongoDB Atlas password.';
    return { connected: false, configured: false, reason: lastConnectionError };
  }

  if (!/^mongodb(\+srv)?:\/\/.+/i.test(uri)) {
    lastConnectionError = 'MONGODB_URI must start with mongodb:// or mongodb+srv://.';
    return { connected: false, configured: false, reason: lastConnectionError };
  }

  if (mongoose.connection.readyState === 1) {
    lastConnectionError = null;
    return { connected: true, configured: true, dbName: mongoose.connection.name };
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  mongoose.set('strictQuery', true);
  mongoose.set('sanitizeFilter', true);

  connectionPromise = (async () => {
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
      try {
        await mongoose.connect(uri, {
          dbName,
          family: 4,
          autoIndex: process.env.NODE_ENV !== 'production',
          serverSelectionTimeoutMS: 8000,
          socketTimeoutMS: 45000,
          maxPoolSize: 10,
        });
        lastConnectionError = null;
        console.log(`[db] Connected to MongoDB Atlas (db: ${mongoose.connection.name})`);
        return { connected: true, configured: true, dbName: mongoose.connection.name };
      } catch (err) {
        lastConnectionError = sanitizeErrorMessage(err);
        console.error(`[db] Attempt ${attempt}/${MAX_RETRIES} failed: ${lastConnectionError}`);
        if (attempt < MAX_RETRIES) {
          await new Promise((resolve) => setTimeout(resolve, BASE_RETRY_DELAY_MS * attempt));
        }
      }
    }
    return { connected: false, configured: true, reason: lastConnectionError };
  })().finally(() => {
    connectionPromise = null;
  });

  return connectionPromise;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDatabaseHealth() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const readyState = mongoose.connection.readyState;
  const configured = isDatabaseConfigured();

  return {
    configured,
    status: configured ? states[readyState] || 'unknown' : 'not_configured',
    readyState,
    dbName: readyState === 1 ? mongoose.connection.name : null,
    error: readyState === 1 ? null : lastConnectionError,
  };
}
