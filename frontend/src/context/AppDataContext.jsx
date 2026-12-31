import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_THEATRES,
  INITIAL_BOOKINGS,
  getUpcomingDates,
} from '../data/movies';
import { DEFAULT_SCREEN_LAYOUTS } from '../data/seatLayouts';
import { fetchLiveTheatresForCity } from '../services/liveDataService';
import { movieApi } from '../services/movieApi';

const AppDataContext = createContext(null);

const STORAGE_KEYS = {
  theatres: 'seatsphere_theatres_v1',
  layouts: 'seatsphere_layouts_v1',
  bookings: 'seatsphere_bookings_v1',
};

function loadOrSeed(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return fallback;
}

function generateShowsForCatalog(movieList, theatreList) {
  if (!movieList.length || !theatreList.length) return [];
  const dates = getUpcomingDates(7).map((d) => d.iso);
  const slots = [
    { time: '10:30 AM', format: '2D', screenId: 'screen-dolby', basePrice: 180, availability: 'Available' },
    { time: '01:45 PM', format: 'IMAX', screenId: 'screen-imax', basePrice: 340, availability: 'Filling Fast' },
    { time: '05:10 PM', format: '2D', screenId: 'screen-luxe', basePrice: 220, availability: 'Available' },
    { time: '08:30 PM', format: '3D', screenId: 'screen-imax', basePrice: 290, availability: 'Almost Full' },
  ];

  const generated = [];
  let counter = 1;
  movieList
    .filter((m) => m.status !== 'Coming Soon')
    .slice(0, 20)
    .forEach((movie, mIdx) => {
      const subset = theatreList.slice(0, Math.min(theatreList.length, 5));
      subset.forEach((theatre, tIdx) => {
        dates.slice(0, 4).forEach((date, dIdx) => {
          slots.forEach((slot, sIdx) => {
            const fmt = (movie.formats || ['2D']).includes(slot.format)
              ? slot.format
              : (movie.formats || ['2D'])[0];
            generated.push({
              id: `live-show-${counter++}`,
              movieId: String(movie.id),
              theatreId: theatre.id,
              screenId: slot.screenId,
              date,
              time: slot.time,
              format: fmt,
              basePrice: slot.basePrice + (tIdx % 3) * 20,
              availability:
                (mIdx + tIdx + dIdx + sIdx) % 5 === 0
                  ? 'Almost Full'
                  : (mIdx + sIdx) % 3 === 0
                    ? 'Filling Fast'
                    : 'Available',
              bookedSeats: ['D5', 'D6', 'E7', 'E8', 'F6'],
              lockedSeats: ['C4', 'G9'],
            });
          });
        });
      });
    });
  return generated;
}

export function AppDataProvider({ children }) {
  const [selectedCity, setSelectedCity] = useState('Surat');
  const [movies, setMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [popularMovies, setPopularMovies] = useState([]);
  const [nowPlayingMovies, setNowPlayingMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);
  const [topRatedMovies, setTopRatedMovies] = useState([]);

  const [moviesLoading, setMoviesLoading] = useState(true);
  const [moviesError, setMoviesError] = useState('');

  const [theatres, setTheatres] = useState(() => loadOrSeed(STORAGE_KEYS.theatres, INITIAL_THEATRES));
  const [screenLayouts, setScreenLayouts] = useState(() =>
    loadOrSeed(STORAGE_KEYS.layouts, DEFAULT_SCREEN_LAYOUTS)
  );
  const [shows, setShows] = useState([]);
  const [bookings, setBookings] = useState(() => loadOrSeed(STORAGE_KEYS.bookings, INITIAL_BOOKINGS));

  const [liveStatus, setLiveStatus] = useState({
    moviesSource: 'backend',
    theatresSource: 'sample',
    syncing: false,
    error: '',
    lastSyncedAt: null,
  });

  const [selectedShowId, setSelectedShowId] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theatres, JSON.stringify(theatres));
  }, [theatres]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.layouts, JSON.stringify(screenLayouts));
  }, [screenLayouts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
  }, [bookings]);

  const loadMoviesFromBackend = useCallback(async () => {
    setMoviesLoading(true);
    setMoviesError('');
    try {
      const [nowRes, trendRes, popRes, upRes, topRes] = await Promise.all([
        movieApi.getNowPlaying(),
        movieApi.getTrending(),
        movieApi.getPopular(),
        movieApi.getUpcoming(),
        movieApi.getTopRated(),
      ]);

      const nowList = nowRes.results || [];
      const trendList = trendRes.results || [];
      const popList = popRes.results || [];
      const upList = (upRes.results || []).map((m) => ({ ...m, status: 'Coming Soon' }));
      const topList = topRes.results || [];

      setNowPlayingMovies(nowList);
      setTrendingMovies(trendList);
      setPopularMovies(popList);
      setUpcomingMovies(upList);
      setTopRatedMovies(topList);

      // Deduplicate into unified catalog
      const map = new Map();
      [...nowList, ...trendList, ...popList, ...topList, ...upList].forEach((m) => {
        if (!map.has(String(m.id))) {
          map.set(String(m.id), m);
        }
      });
      const combined = Array.from(map.values());
      setMovies(combined);
      setShows(generateShowsForCatalog(combined, theatres));

      setLiveStatus((prev) => ({
        ...prev,
        moviesSource: 'tmdb-backend',
        lastSyncedAt: new Date().toLocaleTimeString(),
      }));
    } catch (err) {
      setMoviesError(err.message || 'Unable to load movies from the backend server.');
    } finally {
      setMoviesLoading(false);
    }
  }, [theatres]);

  useEffect(() => {
    loadMoviesFromBackend();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Fetch real theatres for the selected city from OpenStreetMap
  useEffect(() => {
    let cancelled = false;
    async function loadCityTheatres() {
      setLiveStatus((prev) => ({ ...prev, syncing: true, error: '' }));
      let nextTheatres = theatres;
      let theatresSource = liveStatus.theatresSource;

      try {
        const osmTheatres = await fetchLiveTheatresForCity(selectedCity);
        if (!cancelled && osmTheatres.length > 0) {
          nextTheatres = osmTheatres;
          setTheatres(osmTheatres);
          theatresSource = 'osm';
        }
      } catch {
        // Keep current theatres if Overpass fails
      }

      if (!cancelled) {
        if (movies.length > 0) {
          setShows(generateShowsForCatalog(movies, nextTheatres));
        }
        setLiveStatus((prev) => ({
          ...prev,
          theatresSource,
          syncing: false,
          lastSyncedAt: new Date().toLocaleTimeString(),
        }));
      }
    }

    loadCityTheatres();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity]);

  const syncLiveData = useCallback(async () => {
    await loadMoviesFromBackend();
  }, [loadMoviesFromBackend]);

  const createBooking = (bookingData) => {
    const newBooking = {
      id: `SS-${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'Confirmed',
      createdAt: new Date().toISOString(),
      ...bookingData,
    };

    setBookings((prev) => [newBooking, ...prev]);

    if (bookingData.showId && Array.isArray(bookingData.seats)) {
      const seatIds = bookingData.seats.map((s) => s.id);
      setShows((prev) =>
        prev.map((show) =>
          show.id === bookingData.showId
            ? {
                ...show,
                bookedSeats: Array.from(new Set([...(show.bookedSeats || []), ...seatIds])),
              }
            : show
        )
      );
    }

    setSelectedSeats([]);
    return newBooking;
  };

  // Admin CRUD: Movies
  const addMovie = (movie) => {
    const id = movie.id || `${Date.now()}`;
    setMovies((prev) => [{ ...movie, id }, ...prev]);
  };
  const updateMovie = (id, updates) => {
    setMovies((prev) => prev.map((m) => (String(m.id) === String(id) ? { ...m, ...updates } : m)));
  };
  const deleteMovie = (id) => {
    setMovies((prev) => prev.filter((m) => String(m.id) !== String(id)));
  };

  // Admin CRUD: Theatres
  const addTheatre = (theatre) => {
    const id = theatre.id || `theatre-${Date.now()}`;
    setTheatres((prev) => [{ ...theatre, id }, ...prev]);
  };
  const updateTheatre = (id, updates) => {
    setTheatres((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  };
  const deleteTheatre = (id) => {
    setTheatres((prev) => prev.filter((t) => t.id !== id));
  };

  // Admin CRUD: Screen Layouts
  const addScreenLayout = (layout) => {
    const id = layout.id || `screen-${Date.now()}`;
    setScreenLayouts((prev) => [...prev, { ...layout, id }]);
  };
  const updateScreenLayout = (id, updates) => {
    setScreenLayouts((prev) => prev.map((l) => (l.id === id ? { ...l, ...updates } : l)));
  };
  const deleteScreenLayout = (id) => {
    setScreenLayouts((prev) => prev.filter((l) => l.id !== id));
  };

  // Admin CRUD: Shows
  const addShow = (show) => {
    const id = show.id || `show-${Date.now()}`;
    setShows((prev) => [{ bookedSeats: [], lockedSeats: [], ...show, id }, ...prev]);
  };
  const updateShow = (id, updates) => {
    setShows((prev) => prev.map((s) => (s.id === id ? { ...s, ...updates } : s)));
  };
  const deleteShow = (id) => {
    setShows((prev) => prev.filter((s) => s.id !== id));
  };

  const updateBookingStatus = (id, status) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  return (
    <AppDataContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        movies,
        trendingMovies,
        popularMovies,
        nowPlayingMovies,
        upcomingMovies,
        topRatedMovies,
        moviesLoading,
        moviesError,
        refreshMovies: loadMoviesFromBackend,
        theatres,
        screenLayouts,
        shows,
        bookings,
        selectedShowId,
        setSelectedShowId,
        selectedSeats,
        setSelectedSeats,
        createBooking,
        addMovie,
        updateMovie,
        deleteMovie,
        addTheatre,
        updateTheatre,
        deleteTheatre,
        addScreenLayout,
        updateScreenLayout,
        deleteScreenLayout,
        addShow,
        updateShow,
        deleteShow,
        updateBookingStatus,
        liveStatus,
        syncLiveData,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used inside AppDataProvider');
  return ctx;
}
