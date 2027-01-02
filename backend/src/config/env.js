export function validateBackendEnv() {
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT environment variable. Expected an integer between 1 and 65535.');
  }

  const mongoUri = (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim();
  const mongoConfigured =
    /^mongodb(\+srv)?:\/\/.+/i.test(mongoUri) && !/<db_password>|YOUR_ACTUAL_DB_PASSWORD/i.test(mongoUri);
  if (!mongoConfigured) {
    console.warn(
      '[env] Warning: MONGODB_URI is not configured with a password in backend/.env. Database features remain inactive until configured.'
    );
  }

  const jwtSecret = (process.env.JWT_SECRET || '').trim();
  if (!jwtSecret) {
    console.warn('[env] Warning: JWT_SECRET is not set in backend/.env.');
  } else if (jwtSecret.length < 32) {
    console.warn('[env] Warning: JWT_SECRET should be at least 32 characters for production security.');
  }

  const hasTmdbKey = Boolean((process.env.TMDB_API_KEY || '').trim());
  const hasTmdbToken = Boolean((process.env.TMDB_READ_ACCESS_TOKEN || '').trim());

  if (!hasTmdbKey && !hasTmdbToken) {
    console.warn(
      '[env] Warning: Neither TMDB_API_KEY nor TMDB_READ_ACCESS_TOKEN is set. /api/movies/* endpoints will return 503.'
    );
  }

  return {
    port,
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    mongoConfigured,
    jwtConfigured: Boolean(jwtSecret),
    tmdbConfigured: hasTmdbKey || hasTmdbToken,
  };
}
