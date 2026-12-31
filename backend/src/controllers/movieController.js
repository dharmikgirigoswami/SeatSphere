import * as tmdbService from '../services/tmdbService.js';

const ALLOWED_SORTS = new Set([
  'popularity.desc',
  'primary_release_date.desc',
  'vote_average.desc',
]);

function parsePage(rawPage) {
  if (rawPage === undefined) return 1;
  const num = Number(rawPage);
  if (!Number.isInteger(num) || num < 1 || num > 500) {
    const err = new Error('Invalid page parameter. Must be an integer between 1 and 500.');
    err.statusCode = 400;
    throw err;
  }
  return num;
}

function validateMovieId(rawId) {
  if (!/^\d+$/.test(String(rawId || ''))) {
    const err = new Error('Invalid movie ID. Must be a positive integer.');
    err.statusCode = 400;
    throw err;
  }
  return String(rawId);
}

export async function getTrending(req, res, next) {
  try {
    const page = parsePage(req.query.page);
    res.json(await tmdbService.getTrendingMovies(page));
  } catch (err) {
    next(err);
  }
}

export async function getPopular(req, res, next) {
  try {
    const page = parsePage(req.query.page);
    res.json(await tmdbService.getPopularMovies(page));
  } catch (err) {
    next(err);
  }
}

export async function getNowPlaying(req, res, next) {
  try {
    const page = parsePage(req.query.page);
    res.json(await tmdbService.getNowPlayingMovies(page));
  } catch (err) {
    next(err);
  }
}

export async function getUpcoming(req, res, next) {
  try {
    const page = parsePage(req.query.page);
    res.json(await tmdbService.getUpcomingMovies(page));
  } catch (err) {
    next(err);
  }
}

export async function getTopRated(req, res, next) {
  try {
    const page = parsePage(req.query.page);
    res.json(await tmdbService.getTopRatedMovies(page));
  } catch (err) {
    next(err);
  }
}

export async function discover(req, res, next) {
  try {
    const page = parsePage(req.query.page);
    const language = String(req.query.language || '').trim();
    const genre = String(req.query.genre || '').trim();
    const status = String(req.query.status || '').trim();
    const sortBy = String(req.query.sortBy || 'popularity.desc').trim();

    if (language && !tmdbService.LANGUAGE_NAME_TO_CODE[language.toLowerCase()] && !/^[a-z]{2}$/i.test(language)) {
      return res.status(400).json({ error: 'Unsupported language filter.' });
    }
    if (genre && !tmdbService.GENRE_NAME_TO_ID[genre.toLowerCase()] && !/^\d+$/.test(genre)) {
      return res.status(400).json({ error: 'Unsupported genre filter.' });
    }
    if (status && !['Now Showing', 'Coming Soon'].includes(status)) {
      return res.status(400).json({ error: 'Status must be "Now Showing" or "Coming Soon".' });
    }
    if (!ALLOWED_SORTS.has(sortBy)) {
      return res.status(400).json({ error: 'Unsupported sortBy parameter.' });
    }

    const data = await tmdbService.discoverMovies({
      page,
      language,
      genre,
      status,
      sortBy,
    });
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function search(req, res, next) {
  try {
    const query = String(req.query.query || '').trim();
    if (!query || query.length > 100) {
      return res.status(400).json({
        error: 'Search query must be between 1 and 100 characters.',
      });
    }
    const page = parsePage(req.query.page);
    res.json(await tmdbService.searchMovies(query, page));
  } catch (err) {
    next(err);
  }
}

export async function getById(req, res, next) {
  try {
    const id = validateMovieId(req.params.id);
    res.json(await tmdbService.getMovieDetails(id));
  } catch (err) {
    next(err);
  }
}

export async function getCredits(req, res, next) {
  try {
    const id = validateMovieId(req.params.id);
    res.json(await tmdbService.getMovieCredits(id));
  } catch (err) {
    next(err);
  }
}

export async function getVideos(req, res, next) {
  try {
    const id = validateMovieId(req.params.id);
    res.json(await tmdbService.getMovieVideos(id));
  } catch (err) {
    next(err);
  }
}

export async function getSimilar(req, res, next) {
  try {
    const id = validateMovieId(req.params.id);
    const page = parsePage(req.query.page);
    res.json(await tmdbService.getSimilarMovies(id, page));
  } catch (err) {
    next(err);
  }
}

export async function getRecommendations(req, res, next) {
  try {
    const id = validateMovieId(req.params.id);
    const page = parsePage(req.query.page);
    res.json(await tmdbService.getMovieRecommendations(id, page));
  } catch (err) {
    next(err);
  }
}
