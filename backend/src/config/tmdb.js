import dotenv from 'dotenv';

dotenv.config();

export const TMDB_BASE_URL = (process.env.TMDB_BASE_URL || 'https://api.tmdb.org/3').replace(/\/$/, '');
export const TMDB_FALLBACK_BASE_URL = 'https://api.themoviedb.org/3';
export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export function getTmdbAuthConfig() {
  const readAccessToken = (process.env.TMDB_READ_ACCESS_TOKEN || '').trim();
  const apiKey = (process.env.TMDB_API_KEY || '').trim();

  if (!readAccessToken && !apiKey) {
    const err = new Error('TMDB service is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  return {
    readAccessToken,
    apiKey,
  };
}
