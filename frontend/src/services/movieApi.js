const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

async function requestJson(path) {
  const res = await fetch(`${API_BASE}${path}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const movieApi = {
  getHealth: () => requestJson('/health'),
  getTrending: (page = 1) => requestJson(`/movies/trending?page=${page}`),
  getPopular: (page = 1) => requestJson(`/movies/popular?page=${page}`),
  getNowPlaying: (page = 1) => requestJson(`/movies/now-playing?page=${page}`),
  getUpcoming: (page = 1) => requestJson(`/movies/upcoming?page=${page}`),
  getTopRated: (page = 1) => requestJson(`/movies/top-rated?page=${page}`),
  discover: ({ page = 1, language = '', genre = '', status = '', sortBy = 'popularity.desc' } = {}) => {
    const params = new URLSearchParams({ page: String(page), sortBy });
    if (language && language !== 'All') params.set('language', language);
    if (genre && genre !== 'All') params.set('genre', genre);
    if (status && status !== 'All') params.set('status', status);
    return requestJson(`/movies/discover?${params.toString()}`);
  },
  searchMovies: (query, page = 1) =>
    requestJson(`/movies/search?query=${encodeURIComponent(query)}&page=${page}`),
  getMovieDetails: (id) => requestJson(`/movies/${encodeURIComponent(id)}`),
  getMovieCredits: (id) => requestJson(`/movies/${encodeURIComponent(id)}/credits`),
  getMovieVideos: (id) => requestJson(`/movies/${encodeURIComponent(id)}/videos`),
  getMovieSimilar: (id, page = 1) =>
    requestJson(`/movies/${encodeURIComponent(id)}/similar?page=${page}`),
  getMovieRecommendations: (id, page = 1) =>
    requestJson(`/movies/${encodeURIComponent(id)}/recommendations?page=${page}`),
};
