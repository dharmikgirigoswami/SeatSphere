const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMG = 'https://image.tmdb.org/t/p';

const TMDB_KEY_STORAGE = 'seatsphere_tmdb_api_key';

export function getStoredTmdbKey() {
  return (
    import.meta.env.VITE_TMDB_API_KEY ||
    localStorage.getItem(TMDB_KEY_STORAGE) ||
    ''
  ).trim();
}

export function saveTmdbKey(key) {
  if (key && key.trim()) {
    localStorage.setItem(TMDB_KEY_STORAGE, key.trim());
  } else {
    localStorage.removeItem(TMDB_KEY_STORAGE);
  }
}

const TMDB_LANG_MAP = {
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
};

const TMDB_GENRE_MAP = {
  28: 'Action',
  12: 'Adventure',
  16: 'Animation',
  35: 'Comedy',
  80: 'Crime',
  18: 'Drama',
  14: 'Fantasy',
  27: 'Horror',
  9648: 'Thriller',
  10749: 'Romance',
  878: 'Sci-fi',
  53: 'Thriller',
};

// Approximate city center coordinates for distance calculation & Overpass queries
export const CITY_COORDS = {
  Surat: { lat: 21.1702, lon: 72.8311 },
  Mumbai: { lat: 19.076, lon: 72.8777 },
  Ahmedabad: { lat: 23.0225, lon: 72.5714 },
  Bengaluru: { lat: 12.9716, lon: 77.5946 },
  'Delhi NCR': { lat: 28.6139, lon: 77.209 },
  Pune: { lat: 18.5204, lon: 73.8567 },
  Hyderabad: { lat: 17.385, lon: 78.4867 },
  Chennai: { lat: 13.0827, lon: 80.2707 },
};

function haversineKm(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}

function mapTmdbMovie(m, status) {
  const genres = (m.genre_ids || [])
    .map((id) => TMDB_GENRE_MAP[id])
    .filter(Boolean);
  const releaseDate = m.release_date || '2026-12-26';
  const releaseYear = Number(releaseDate.slice(0, 4)) || 2026;

  return {
    id: `tmdb-${m.id}`,
    tmdbId: m.id,
    title: m.title || m.original_title,
    rating: m.adult ? 'A' : m.vote_average >= 7 ? 'UA13+' : 'UA16+',
    language: TMDB_LANG_MAP[m.original_language] || 'English',
    genres: genres.length > 0 ? Array.from(new Set(genres)) : ['Drama'],
    duration: '2h 15m',
    releaseYear,
    releaseDate,
    status,
    popularity: Math.round(m.popularity || 80),
    isNewRelease: status === 'Now Showing',
    formats: ['2D', 'IMAX'],
    posterImage: m.poster_path ? `${TMDB_IMG}/w500${m.poster_path}` : null,
    backdropImage: m.backdrop_path ? `${TMDB_IMG}/w1280${m.backdrop_path}` : null,
    palette: ['#18181b', '#27272a', '#ef4444'],
    tagline: m.overview ? m.overview.slice(0, 90) : 'Now in theatres.',
    synopsis: m.overview || 'Synopsis not available.',
    cast: [],
    crew: [],
    trailerKey: null,
    trailerDuration: '2:15',
    cinemasCount: status === 'Now Showing' ? 6 : 0,
    voteAverage: m.vote_average ? Number(m.vote_average).toFixed(1) : null,
  };
}

/**
 * Fetches live Now Playing & Upcoming movies from TMDB (region IN).
 */
export async function fetchLiveTmdbMovies(apiKey) {
  if (!apiKey) throw new Error('TMDB API key not configured.');

  const [nowRes, upRes] = await Promise.all([
    fetch(`${TMDB_BASE}/movie/now_playing?api_key=${encodeURIComponent(apiKey)}&region=IN&page=1`),
    fetch(`${TMDB_BASE}/movie/upcoming?api_key=${encodeURIComponent(apiKey)}&region=IN&page=1`),
  ]);

  if (!nowRes.ok || !upRes.ok) {
    throw new Error(`TMDB request failed (${nowRes.status})`);
  }

  const nowJson = await nowRes.json();
  const upJson = await upRes.json();

  const nowList = (nowJson.results || []).slice(0, 14).map((m) => mapTmdbMovie(m, 'Now Showing'));
  const nowIds = new Set(nowList.map((m) => m.tmdbId));
  const upList = (upJson.results || [])
    .filter((m) => !nowIds.has(m.id))
    .slice(0, 6)
    .map((m) => mapTmdbMovie(m, 'Coming Soon'));

  return [...nowList, ...upList];
}

/**
 * Fetches full details (runtime, cast, crew, YouTube trailer) for a TMDB movie.
 */
export async function fetchTmdbMovieDetails(tmdbId, apiKey) {
  if (!apiKey || !tmdbId) return null;
  const res = await fetch(
    `${TMDB_BASE}/movie/${tmdbId}?api_key=${encodeURIComponent(apiKey)}&append_to_response=credits,videos`
  );
  if (!res.ok) return null;
  const data = await res.json();

  const hrs = Math.floor((data.runtime || 135) / 60);
  const mins = (data.runtime || 135) % 60;
  const duration = `${hrs}h ${mins}m`;

  const cast = (data.credits?.cast || []).slice(0, 6).map((c) => ({
    name: c.name,
    role: c.character || 'Cast',
  }));

  const crew = (data.credits?.crew || [])
    .filter((c) => ['Director', 'Original Music Composer', 'Producer'].includes(c.job))
    .slice(0, 4)
    .map((c) => ({
      name: c.name,
      role: c.job,
    }));

  const trailer = (data.videos?.results || []).find(
    (v) => v.site === 'YouTube' && (v.type === 'Trailer' || v.type === 'Teaser')
  );

  return {
    duration,
    synopsis: data.overview,
    tagline: data.tagline || undefined,
    cast,
    crew,
    trailerKey: trailer?.key || null,
  };
}

/**
 * Fetches real cinemas/theatres around a city using OpenStreetMap Overpass API (no API key needed).
 */
export async function fetchLiveTheatresForCity(city) {
  const coords = CITY_COORDS[city] || CITY_COORDS.Surat;
  const query = `
    [out:json][timeout:15];
    (
      node["amenity"="cinema"](around:25000,${coords.lat},${coords.lon});
      way["amenity"="cinema"](around:25000,${coords.lat},${coords.lon});
    );
    out center 20;
  `;

  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: `data=${encodeURIComponent(query)}`,
  });

  if (!res.ok) {
    throw new Error(`OpenStreetMap Overpass error (${res.status})`);
  }

  const json = await res.json();
  const elements = json.elements || [];

  const mapped = elements
    .filter((el) => el.tags && el.tags.name)
    .map((el, idx) => {
      const lat = el.lat ?? el.center?.lat ?? coords.lat;
      const lon = el.lon ?? el.center?.lon ?? coords.lon;
      const tags = el.tags;
      const addrParts = [
        tags['addr:street'],
        tags['addr:suburb'] || tags['addr:neighbourhood'],
        tags['addr:city'] || city,
      ].filter(Boolean);

      return {
        id: `osm-${el.id}`,
        name: tags.name,
        address: addrParts.length > 0 ? addrParts.join(', ') : `${city} Area`,
        city,
        distanceKm: haversineKm(coords.lat, coords.lon, lat, lon),
        screens: Number(tags['screen'] || tags['screens']) || ((idx % 4) + 3),
        formats: idx % 3 === 0 ? ['2D', '3D', 'IMAX'] : ['2D', '3D'],
        facilities: [
          'Dolby Atmos',
          ...(idx % 2 === 0 ? ['Recliner'] : []),
          'Parking',
          'Food Court',
        ],
        isLive: true,
      };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, 12);

  return mapped;
}
