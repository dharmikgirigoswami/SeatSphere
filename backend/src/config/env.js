export function validateBackendEnv() {
  const port = Number(process.env.PORT || 5000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Invalid PORT environment variable. Expected an integer between 1 and 65535.');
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
    tmdbConfigured: hasTmdbKey || hasTmdbToken,
  };
}
