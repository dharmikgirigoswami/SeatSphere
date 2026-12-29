import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  INITIAL_MOVIES,
  INITIAL_THEATRES,
  INITIAL_SHOWS,
  INITIAL_BOOKINGS,
  getUpcomingDates,
} from '../data/movies';
import { DEFAULT_SCREEN_LAYOUTS } from '../data/seatLayouts';
import {
  fetchLiveTheatresForCity,
  fetchLiveTmdbMovies,
  getStoredTmdbKey,
  saveTmdbKey,
} from '../services/liveDataService';

const AppDataContext = createContext(null);

const STORAGE_KEYS = {
  movies: 'seatsphere_movies_v1',
  theatres: 'seatsphere_theatres_v1',
  layouts: 'seatsphere_layouts_v1',
  shows: 'seatsphere_shows_v1',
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
  const dates = getUpcomingDates(4).map((d) => d.iso);
  const slots = [
    { time: '10:30 AM', format: '2D', screenId: 'screen-dolby', basePrice: 200, availability: 'Available' },
    { time: '01:45 PM', format: 'IMAX', screenId: 'screen-imax', basePrice: 360, availability: 'Filling Fast' },
    { time: '05:10 PM', format: '2D', screenId: 'screen-luxe', basePrice: 240, availability: 'Available' },
    { time: '08:30 PM', format: '3D', screenId: 'screen-imax', basePrice: 300, availability: 'Almost Full' },
  ];

  const generated = [];
  let counter = 1;
  movieList
    .filter((m) => m.status === 'Now Showing')
    .forEach((movie, mIdx) => {
      const subset = theatreList.slice(0, Math.min(theatreList.length, mIdx % 2 === 0 ? 5 : 4));
      subset.forEach((theatre, tIdx) => {
        dates.forEach((date, dIdx) => {
          slots.slice(0, 3).forEach((slot, sIdx) => {
            const fmt = (movie.formats || ['2D']).includes(slot.format)
              ? slot.format
              : (movie.formats || ['2D'])[0];
            generated.push({
              id: `live-show-${counter++}`,
              movieId: movie.id,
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
  const [movies, setMovies] = useState(() => loadOrSeed(STORAGE_KEYS.movies, INITIAL_MOVIES));
  const [theatres, setTheatres] = useState(() => loadOrSeed(STORAGE_KEYS.theatres, INITIAL_THEATRES));
  const [screenLayouts, setScreenLayouts] = useState(() =>
    loadOrSeed(STORAGE_KEYS.layouts, DEFAULT_SCREEN_LAYOUTS)
  );
  const [shows, setShows] = useState(() => loadOrSeed(STORAGE_KEYS.shows, INITIAL_SHOWS));
  const [bookings, setBookings] = useState(() => loadOrSeed(STORAGE_KEYS.bookings, INITIAL_BOOKINGS));

  const [tmdbKey, setTmdbKey] = useState(getStoredTmdbKey);
  const [liveStatus, setLiveStatus] = useState({
    moviesSource: 'sample',
    theatresSource: 'sample',
    syncing: false,
    error: '',
    lastSyncedAt: null,
  });

  // Active booking flow state
  const [selectedShowId, setSelectedShowId] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.movies, JSON.stringify(movies));
  }, [movies]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.theatres, JSON.stringify(theatres));
  }, [theatres]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.layouts, JSON.stringify(screenLayouts));
  }, [screenLayouts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.shows, JSON.stringify(shows));
  }, [shows]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings));
  }, [bookings]);

  const syncLiveData = useCallback(
    async (cityOverride, keyOverride) => {
      const targetCity = cityOverride || selectedCity;
      const activeKey = keyOverride !== undefined ? keyOverride : tmdbKey;

      setLiveStatus((prev) => ({ ...prev, syncing: true, error: '' }));

      let nextMovies = movies;
      let nextTheatres = theatres;
      let moviesSource = activeKey ? liveStatus.moviesSource : 'sample';
      let theatresSource = liveStatus.theatresSource;
      const errors = [];

      // 1. Fetch real-time theatres from OpenStreetMap Overpass (no API key required)
      try {
        const osmTheatres = await fetchLiveTheatresForCity(targetCity);
        if (osmTheatres.length > 0) {
          nextTheatres = osmTheatres;
          setTheatres(osmTheatres);
          theatresSource = 'osm';
        }
      } catch (err) {
        errors.push(`Theatres: ${err.message}`);
      }

      // 2. Fetch real-time movies from TMDB if API key is configured
      if (activeKey) {
        try {
          const tmdbMovies = await fetchLiveTmdbMovies(activeKey);
          if (tmdbMovies.length > 0) {
            nextMovies = tmdbMovies;
            setMovies(tmdbMovies);
            moviesSource = 'tmdb';
          }
        } catch (err) {
          errors.push(`Movies: ${err.message}`);
        }
      }

      // Regenerate showtimes connecting the live movies & live theatres
      if (theatresSource === 'osm' || moviesSource === 'tmdb') {
        setShows(generateShowsForCatalog(nextMovies, nextTheatres));
      }

      setLiveStatus({
        moviesSource,
        theatresSource,
        syncing: false,
        error: errors.join(' | '),
        lastSyncedAt: new Date().toLocaleTimeString(),
      });
    },
    [selectedCity, tmdbKey, movies, theatres, liveStatus.moviesSource, liveStatus.theatresSource]
  );

  // Automatically fetch real theatres for the selected city on mount & city change
  useEffect(() => {
    let cancelled = false;
    async function loadCityLive() {
      setLiveStatus((prev) => ({ ...prev, syncing: true, error: '' }));
      let nextMovies = movies;
      let nextTheatres = theatres;
      let moviesSource = liveStatus.moviesSource;
      let theatresSource = liveStatus.theatresSource;

      try {
        const osmTheatres = await fetchLiveTheatresForCity(selectedCity);
        if (!cancelled && osmTheatres.length > 0) {
          nextTheatres = osmTheatres;
          setTheatres(osmTheatres);
          theatresSource = 'osm';
        }
      } catch {
        // Keep existing theatres if Overpass times out
      }

      if (tmdbKey && moviesSource !== 'tmdb') {
        try {
          const tmdbMovies = await fetchLiveTmdbMovies(tmdbKey);
          if (!cancelled && tmdbMovies.length > 0) {
            nextMovies = tmdbMovies;
            setMovies(tmdbMovies);
            moviesSource = 'tmdb';
          }
        } catch {
          // Keep fallback movies
        }
      }

      if (!cancelled && (theatresSource === 'osm' || moviesSource === 'tmdb')) {
        setShows(generateShowsForCatalog(nextMovies, nextTheatres));
      }

      if (!cancelled) {
        setLiveStatus({
          moviesSource,
          theatresSource,
          syncing: false,
          error: '',
          lastSyncedAt: new Date().toLocaleTimeString(),
        });
      }
    }

    loadCityLive();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCity]);

  const configureTmdbKey = async (newKey) => {
    saveTmdbKey(newKey);
    setTmdbKey(newKey.trim());
    await syncLiveData(selectedCity, newKey.trim());
  };

  // Booking creation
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
    const id = movie.id || `${movie.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`;
    setMovies((prev) => [{ ...movie, id }, ...prev]);
  };
  const updateMovie = (id, updates) => {
    setMovies((prev) => prev.map((m) => (m.id === id ? { ...m, ...updates } : m)));
  };
  const deleteMovie = (id) => {
    setMovies((prev) => prev.filter((m) => m.id !== id));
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

  // Admin Booking status
  const updateBookingStatus = (id, status) => {
    setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
  };

  return (
    <AppDataContext.Provider
      value={{
        selectedCity,
        setSelectedCity,
        movies,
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
        tmdbKey,
        configureTmdbKey,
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
