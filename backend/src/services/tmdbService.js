import {
  TMDB_BASE_URL,
  TMDB_FALLBACK_BASE_URL,
  TMDB_IMAGE_BASE_URL,
  getTmdbAuthConfig,
} from '../config/tmdb.js';
import {
  withCache,
  LIST_TTL_SECONDS,
  DETAIL_TTL_SECONDS,
  HEALTH_TTL_SECONDS,
} from '../config/cache.js';

const LANG_MAP = {
  en: 'English',
  hi: 'Hindi',
  gu: 'Gujarati',
  ta: 'Tamil',
  te: 'Telugu',
  ml: 'Malayalam',
  mr: 'Marathi',
  ko: 'Korean',
  kn: 'Kannada',
  pa: 'Punjabi',
  ja: 'Japanese',
  fr: 'French',
  es: 'Spanish',
};

export const LANGUAGE_NAME_TO_CODE = {
  english: 'en',
  hindi: 'hi',
  gujarati: 'gu',
  tamil: 'ta',
  telugu: 'te',
  malayalam: 'ml',
  marathi: 'mr',
  korean: 'ko',
};

const GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  99: 'Documentary',
  18: 'Drama',
  10751: 'Family',
  14: 'Fantasy',
  36: 'History',
  27: 'Horror',
  10402: 'Music',
  9648: 'Thriller',
  10749: 'Romance',
  878: 'Sci-fi',
  53: 'Thriller',
  10752: 'War',
  37: 'Western',
};

export const GENRE_NAME_TO_ID = {
  action: '28',
  adventure: '12',
  comedy: '35',
  drama: '18',
  'sci-fi': '878',
  scifi: '878',
  thriller: '53',
};

async function tmdbFetch(path, params = {}) {
  const { readAccessToken, apiKey } = getTmdbAuthConfig();

  const buildRequest = (baseUrl) => {
    const url = new URL(`${baseUrl}${path}`);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        url.searchParams.set(k, String(v));
      }
    });

    const headers = { Accept: 'application/json' };
    if (readAccessToken) {
      headers.Authorization = `Bearer ${readAccessToken}`;
    } else if (apiKey) {
      url.searchParams.set('api_key', apiKey);
    }

    return { url: url.toString(), headers };
  };

  let response;
  try {
    const primary = buildRequest(TMDB_BASE_URL);
    response = await fetch(primary.url, {
      headers: primary.headers,
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    try {
      const fallback = buildRequest(TMDB_FALLBACK_BASE_URL);
      response = await fetch(fallback.url, {
        headers: fallback.headers,
        signal: AbortSignal.timeout(8000),
      });
    } catch {
      const err = new Error('Unable to reach upstream TMDB service (network or timeout error).');
      err.statusCode = 502;
      throw err;
    }
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      const err = new Error('Upstream TMDB authentication failed.');
      err.statusCode = response.status;
      throw err;
    }
    if (response.status === 404) {
      const err = new Error('Movie not found.');
      err.statusCode = 404;
      throw err;
    }
    const err = new Error('Unable to fetch movie data from upstream TMDB service.');
    err.statusCode = 502;
    throw err;
  }

  return response.json();
}

function formatRuntime(minutes) {
  if (!minutes || Number.isNaN(Number(minutes))) return '2h 15m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hrs}h ${mins}m`;
}

function normalizeMovieSummary(m, defaultStatus = 'Now Showing') {
  const releaseDate = m.release_date || '2026-01-01';
  const releaseYear = Number(releaseDate.slice(0, 4)) || 2026;
  const genres = Array.isArray(m.genres)
    ? m.genres.map((g) => g.name)
    : (m.genre_ids || []).map((id) => GENRE_MAP[id]).filter(Boolean);

  const isUpcoming =
    defaultStatus === 'Coming Soon' ||
    (m.release_date && new Date(m.release_date) > new Date());

  return {
    id: String(m.id),
    tmdbId: m.id,
    title: m.title || m.original_title || 'Untitled',
    rating: m.adult ? 'A' : m.vote_average >= 7 ? 'UA13+' : 'UA16+',
    voteAverage: m.vote_average ? Number(m.vote_average.toFixed(1)) : null,
    voteCount: m.vote_count || 0,
    language: LANG_MAP[m.original_language] || 'English',
    genres: genres.length > 0 ? Array.from(new Set(genres)) : ['Drama'],
    duration: formatRuntime(m.runtime),
    releaseYear,
    releaseDate,
    status: isUpcoming ? 'Coming Soon' : 'Now Showing',
    popularity: Math.round(m.popularity || 0),
    isNewRelease: !isUpcoming,
    formats: ['2D', 'IMAX'],
    posterImage: m.poster_path ? `${TMDB_IMAGE_BASE_URL}/w500${m.poster_path}` : null,
    backdropImage: m.backdrop_path ? `${TMDB_IMAGE_BASE_URL}/w1280${m.backdrop_path}` : null,
    palette: ['#18181b', '#27272a', '#ef4444'],
    tagline: m.tagline || (m.overview ? m.overview.slice(0, 100) : 'Now in theatres.'),
    synopsis: m.overview || 'No synopsis available.',
    cinemasCount: isUpcoming ? 0 : 6,
  };
}

export async function getTrendingMovies(page = 1) {
  return withCache(`movies:trending:p${page}`, LIST_TTL_SECONDS, async () => {
    const data = await tmdbFetch('/trending/movie/week', { page, language: 'en-US' });
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).map((m) => normalizeMovieSummary(m, 'Now Showing')),
    };
  });
}

export async function getPopularMovies(page = 1) {
  return withCache(`movies:popular:p${page}`, LIST_TTL_SECONDS, async () => {
    const data = await tmdbFetch('/movie/popular', { page, region: 'IN', language: 'en-US' });
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).map((m) => normalizeMovieSummary(m, 'Now Showing')),
    };
  });
}

export async function getNowPlayingMovies(page = 1) {
  return withCache(`movies:now-playing:p${page}`, LIST_TTL_SECONDS, async () => {
    const data = await tmdbFetch('/movie/now_playing', { page, region: 'IN', language: 'en-US' });
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).map((m) => normalizeMovieSummary(m, 'Now Showing')),
    };
  });
}

export async function getUpcomingMovies(page = 1) {
  return withCache(`movies:upcoming:p${page}`, LIST_TTL_SECONDS, async () => {
    const data = await tmdbFetch('/movie/upcoming', { page, region: 'IN', language: 'en-US' });
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).map((m) => normalizeMovieSummary(m, 'Coming Soon')),
    };
  });
}

export async function getTopRatedMovies(page = 1) {
  return withCache(`movies:top-rated:p${page}`, LIST_TTL_SECONDS, async () => {
    const data = await tmdbFetch('/movie/top_rated', { page, region: 'IN', language: 'en-US' });
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).map((m) => normalizeMovieSummary(m, 'Now Showing')),
    };
  });
}

export async function discoverMovies({
  page = 1,
  language = '',
  genre = '',
  status = '',
  sortBy = 'popularity.desc',
}) {
  const langCode = LANGUAGE_NAME_TO_CODE[language.toLowerCase()] || (language.length === 2 ? language.toLowerCase() : '');
  const genreId = GENRE_NAME_TO_ID[genre.toLowerCase()] || (/^\d+$/.test(genre) ? genre : '');
  const todayIso = new Date().toISOString().slice(0, 10);

  const cacheKey = `movies:discover:p${page}:l=${langCode}:g=${genreId}:s=${status}:sort=${sortBy}`;

  return withCache(cacheKey, LIST_TTL_SECONDS, async () => {
    const params = {
      page,
      include_adult: false,
      language: 'en-US',
      sort_by: sortBy,
      with_original_language: langCode || undefined,
      with_genres: genreId || undefined,
    };

    if (status === 'Now Showing') {
      params['primary_release_date.lte'] = todayIso;
    } else if (status === 'Coming Soon') {
      params['primary_release_date.gte'] = todayIso;
    }

    const data = await tmdbFetch('/discover/movie', params);
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).map((m) =>
        normalizeMovieSummary(m, status === 'Coming Soon' ? 'Coming Soon' : 'Now Showing')
      ),
    };
  });
}

export async function searchMovies(query, page = 1) {
  const normalizedQ = query.trim().toLowerCase();
  return withCache(`movies:search:q=${normalizedQ}:p${page}`, LIST_TTL_SECONDS, async () => {
    const data = await tmdbFetch('/search/movie', {
      query,
      page,
      include_adult: false,
      language: 'en-US',
    });
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).map((m) => normalizeMovieSummary(m)),
    };
  });
}

export async function getMovieDetails(id) {
  return withCache(`movies:detail:${id}`, DETAIL_TTL_SECONDS, async () => {
    const data = await tmdbFetch(`/movie/${id}`, { language: 'en-US' });
    return {
      ...normalizeMovieSummary(data),
      budget: data.budget || 0,
      revenue: data.revenue || 0,
      imdbId: data.imdb_id || null,
    };
  });
}

export async function getMovieCredits(id) {
  return withCache(`movies:credits:${id}`, DETAIL_TTL_SECONDS, async () => {
    const data = await tmdbFetch(`/movie/${id}/credits`, { language: 'en-US' });
    return {
      cast: (data.cast || []).slice(0, 10).map((c) => ({
        id: c.id,
        name: c.name,
        role: c.character || 'Cast',
        profileImage: c.profile_path ? `${TMDB_IMAGE_BASE_URL}/w185${c.profile_path}` : null,
      })),
      crew: (data.crew || [])
        .filter((c) => ['Director', 'Producer', 'Original Music Composer', 'Writer'].includes(c.job))
        .slice(0, 6)
        .map((c) => ({
          id: c.id,
          name: c.name,
          role: c.job,
        })),
    };
  });
}

export async function getMovieVideos(id) {
  return withCache(`movies:videos:${id}`, DETAIL_TTL_SECONDS, async () => {
    const data = await tmdbFetch(`/movie/${id}/videos`, { language: 'en-US' });
    const videos = (data.results || [])
      .filter((v) => v.site === 'YouTube')
      .map((v) => ({
        id: v.id,
        key: v.key,
        name: v.name,
        type: v.type,
        official: Boolean(v.official),
      }));

    const primaryTrailer =
      videos.find((v) => v.type === 'Trailer' && v.official) ||
      videos.find((v) => v.type === 'Trailer') ||
      videos[0] ||
      null;

    return {
      trailerKey: primaryTrailer?.key || null,
      videos,
    };
  });
}

export async function getSimilarMovies(id, page = 1) {
  return withCache(`movies:similar:${id}:p${page}`, DETAIL_TTL_SECONDS, async () => {
    const data = await tmdbFetch(`/movie/${id}/similar`, { page, language: 'en-US' });
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).slice(0, 10).map((m) => normalizeMovieSummary(m)),
    };
  });
}

export async function getMovieRecommendations(id, page = 1) {
  return withCache(`movies:recs:${id}:p${page}`, DETAIL_TTL_SECONDS, async () => {
    const data = await tmdbFetch(`/movie/${id}/recommendations`, { page, language: 'en-US' });
    return {
      page: data.page,
      totalPages: data.total_pages,
      totalResults: data.total_results || 0,
      results: (data.results || []).slice(0, 10).map((m) => normalizeMovieSummary(m)),
    };
  });
}

export async function checkTmdbHealth() {
  const configured = Boolean(process.env.TMDB_READ_ACCESS_TOKEN || process.env.TMDB_API_KEY);
  if (!configured) {
    return { configured: false, status: 'unconfigured' };
  }

  try {
    return await withCache('health:tmdb', HEALTH_TTL_SECONDS, async () => {
      await tmdbFetch('/configuration');
      return { configured: true, status: 'connected' };
    });
  } catch {
    return { configured: true, status: 'unreachable' };
  }
}
