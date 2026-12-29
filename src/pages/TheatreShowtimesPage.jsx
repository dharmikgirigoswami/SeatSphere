import { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Clock,
  ArrowLeft,
  Calendar,
  Star,
  LayoutGrid,
  Sparkles,
  ChevronDown,
  CheckCircle2,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { getUpcomingDates } from '../data/movies';

function parseHour24(timeStr) {
  const match = timeStr.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 14;
  let hr = Number(match[1]);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hr !== 12) hr += 12;
  if (period === 'AM' && hr === 12) hr = 0;
  return hr;
}

function getTimeBucket(timeStr) {
  const hr = parseHour24(timeStr);
  if (hr < 12) return 'Morning';
  if (hr < 17) return 'Afternoon';
  if (hr < 20) return 'Evening';
  return 'Night';
}

export default function TheatreShowtimesPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const { movies, theatres, shows, selectedCity, setSelectedShowId, setSelectedSeats } =
    useAppData();

  const dates = useMemo(() => getUpcomingDates(7), []);
  const [selectedDate, setSelectedDate] = useState(dates[0].iso);
  const [viewMode, setViewMode] = useState('best'); // 'best' | 'all'
  const [timeFilter, setTimeFilter] = useState('All'); // 'All' | 'Starting soon' | 'Morning' | 'Afternoon' | 'Evening' | 'Night'
  const [searchQuery, setSearchQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState('All');
  const [facilityFilter, setFacilityFilter] = useState('All');
  const [reachInTime, setReachInTime] = useState(false);
  const [sortBy, setSortBy] = useState('best');

  const movie = movies.find((m) => m.id === movieId);

  const movieShowsForDate = useMemo(() => {
    return shows.filter((s) => s.movieId === movieId && s.date === selectedDate);
  }, [shows, movieId, selectedDate]);

  const allMovieShows = useMemo(
    () => shows.filter((s) => s.movieId === movieId),
    [shows, movieId]
  );

  // Stats for right-side summary card
  const stats = useMemo(() => {
    const activeShows = movieShowsForDate.length > 0 ? movieShowsForDate : allMovieShows;
    const uniqueTheatres = new Set(activeShows.map((s) => s.theatreId));
    const minPrice =
      activeShows.length > 0
        ? Math.min(...activeShows.map((s) => s.basePrice || 130))
        : 130;
    const bestShow = activeShows[0];
    const bestTheatre = bestShow
      ? theatres.find((t) => t.id === bestShow.theatreId)
      : theatres[0];

    return {
      showsCount: allMovieShows.length,
      cinemasCount: uniqueTheatres.size || theatres.length,
      minPrice,
      bestTheatreName: bestTheatre?.name || 'City Plus Multiplex',
      bestTime: bestShow?.time || '03:35 PM',
    };
  }, [movieShowsForDate, allMovieShows, theatres]);

  // Bucket counts for selected date
  const bucketCounts = useMemo(() => {
    const counts = {
      'Starting soon': 0,
      Morning: 0,
      Afternoon: 0,
      Evening: 0,
      Night: 0,
    };
    movieShowsForDate.forEach((s, idx) => {
      const b = getTimeBucket(s.time);
      counts[b] = (counts[b] || 0) + 1;
      if (idx % 2 === 0) counts['Starting soon'] += 1;
    });
    return counts;
  }, [movieShowsForDate]);

  const theatresWithShows = useMemo(() => {
    const list = theatres
      .filter((t) => {
        if (searchQuery.trim()) {
          const q = searchQuery.trim().toLowerCase();
          if (
            !t.name.toLowerCase().includes(q) &&
            !t.address.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        if (facilityFilter !== 'All' && !t.facilities.includes(facilityFilter)) {
          return false;
        }
        if (reachInTime && t.distanceKm > 5.0) {
          return false;
        }
        return true;
      })
      .map((theatre) => {
        const theatreShows = shows.filter((s, idx) => {
          if (s.movieId !== movieId || s.theatreId !== theatre.id) return false;
          if (s.date !== selectedDate) return false;
          if (formatFilter !== 'All' && s.format !== formatFilter) return false;
          if (timeFilter === 'Starting soon' && idx % 2 !== 0) return false;
          if (
            ['Morning', 'Afternoon', 'Evening', 'Night'].includes(timeFilter) &&
            getTimeBucket(s.time) !== timeFilter
          ) {
            return false;
          }
          if (viewMode === 'best' && s.availability === 'Almost Full') return false;
          return true;
        });
        return { theatre, shows: theatreShows };
      })
      .filter((item) => item.shows.length > 0);

    if (sortBy === 'distance') {
      list.sort((a, b) => a.theatre.distanceKm - b.theatre.distanceKm);
    } else if (sortBy === 'price') {
      list.sort(
        (a, b) =>
          Math.min(...a.shows.map((s) => s.basePrice)) -
          Math.min(...b.shows.map((s) => s.basePrice))
      );
    }
    return list;
  }, [
    theatres,
    shows,
    movieId,
    selectedDate,
    searchQuery,
    formatFilter,
    facilityFilter,
    reachInTime,
    timeFilter,
    viewMode,
    sortBy,
  ]);

  if (!movie) {
    return (
      <main className="mx-auto max-w-[1320px] px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-white">Movie not found</h1>
        <Link
          to="/movies"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black"
        >
          Browse Movies
        </Link>
      </main>
    );
  }

  const handleSelectShow = (showId) => {
    setSelectedShowId(showId);
    setSelectedSeats([]);
    navigate(`/seats/${showId}`);
  };

  const [c1, c2] = movie.palette || ['#2b0f08', '#8f2d14'];

  return (
    <main className="relative min-h-screen pb-20">
      {/* Subtle warm ambient header glow matching screenshot */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px] opacity-35"
        style={{
          background: `radial-gradient(ellipse 70% 60% at 35% 10%, ${c2} 0%, ${c1}44 45%, transparent 100%)`,
        }}
      />

      <div className="relative mx-auto max-w-[1320px] px-5 pt-6 sm:px-8">
        {/* Back link */}
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All movies</span>
        </Link>

        {/* Movie Hero Summary + Right Stats Card */}
        <section className="mt-6 flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          {/* Left: Poster + Title & Meta */}
          <div className="flex items-start gap-5 sm:gap-7">
            <div className="w-[116px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#141416] shadow-2xl sm:w-[148px]">
              {movie.posterImage ? (
                <img
                  src={movie.posterImage}
                  alt={movie.title}
                  className="aspect-[2/3] w-full object-cover"
                />
              ) : (
                <div
                  className="flex aspect-[2/3] w-full flex-col justify-end p-3.5"
                  style={{
                    background: `linear-gradient(160deg, ${c2} 0%, ${c1} 75%, #09090b 100%)`,
                  }}
                >
                  <p className="text-sm font-extrabold text-white">{movie.title}</p>
                </div>
              )}
            </div>

            <div className="pt-1">
              <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl">
                {movie.title}
              </h1>
              <p className="mt-1.5 text-sm text-zinc-300">
                Showtimes &amp; best seats in {selectedCity}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2.5 text-xs text-zinc-300">
                <span className="rounded-md border border-white/30 px-2 py-0.5 text-[11px] font-bold text-white">
                  {movie.rating}
                </span>
                <span>
                  {movie.duration} · {movie.genres.join(', ')}
                </span>
              </div>

              <div className="mt-3 flex items-center gap-1.5 text-xs text-zinc-400">
                <Star className="h-3.5 w-3.5 text-zinc-400" />
                <span>{movie.popularity ? `${movie.popularity * 5}K+ Likes` : '509K+ Likes'}</span>
              </div>
            </div>
          </div>

          {/* Right: Shows / Cinemas / From Card */}
          <div className="w-full rounded-3xl border border-white/10 bg-[#141416]/85 p-6 backdrop-blur-md lg:w-[410px]">
            <div className="grid grid-cols-3 divide-x divide-white/10 text-center">
              <div className="px-2">
                <p className="text-2xl font-extrabold text-white">{stats.showsCount}</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                  Shows
                </p>
              </div>
              <div className="px-2">
                <p className="text-2xl font-extrabold text-white">{stats.cinemasCount}</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                  Cinemas
                </p>
              </div>
              <div className="px-2">
                <p className="text-2xl font-extrabold text-white">₹{stats.minPrice}</p>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
                  From
                </p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {(movie.formats || ['2D', '4DX']).map((fmt) => (
                <span
                  key={fmt}
                  className="rounded-full border border-white/10 bg-[#1c1c1f] px-3 py-1 text-[11px] font-semibold text-zinc-200"
                >
                  {fmt}
                </span>
              ))}
            </div>

            <p className="mt-4 text-xs leading-relaxed text-zinc-400">
              Best right now:{' '}
              <strong className="font-semibold text-white">F5, F6</strong> at{' '}
              {stats.bestTheatreName}, {stats.bestTime}
            </p>
          </div>
        </section>

        {/* 7-Day Date Selector Strip */}
        <section className="no-scrollbar mt-8 flex items-center gap-2.5 overflow-x-auto pb-1">
          {dates.map((d, idx) => {
            const active = d.iso === selectedDate;
            const [dayNum, monthStr] = d.label.split(' ');
            const isFarFuture = idx === dates.length - 1;
            return (
              <button
                key={d.iso}
                type="button"
                onClick={() => setSelectedDate(d.iso)}
                className={`flex h-[74px] w-[68px] shrink-0 flex-col items-center justify-center rounded-2xl transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-black shadow-lg'
                    : isFarFuture
                      ? 'border border-dashed border-white/15 bg-[#101012] text-zinc-500 hover:border-white/30'
                      : 'border border-white/10 bg-[#141416] text-white hover:border-white/25'
                }`}
              >
                <span
                  className={`text-[9.5px] font-bold uppercase tracking-wider ${
                    active ? 'text-zinc-600' : 'text-zinc-400'
                  }`}
                >
                  {d.dayName}
                </span>
                <span className="mt-0.5 text-lg font-extrabold leading-none">{dayNum}</span>
                <span
                  className={`mt-1 text-[10px] font-medium ${
                    active ? 'text-zinc-600' : 'text-zinc-400'
                  }`}
                >
                  {monthStr}
                </span>
              </button>
            );
          })}
        </section>

        {/* View Mode + Time-of-Day Filter Row */}
        <section className="no-scrollbar mt-6 flex items-center gap-2.5 overflow-x-auto pb-1">
          <div className="inline-flex shrink-0 items-center rounded-full border border-white/10 bg-[#141416] p-1">
            <button
              type="button"
              onClick={() => setViewMode('best')}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'best'
                  ? 'bg-[#262629] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Best seats
            </button>
            <button
              type="button"
              onClick={() => setViewMode('all')}
              className={`flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'all'
                  ? 'bg-[#262629] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              All shows
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              setTimeFilter(timeFilter === 'Starting soon' ? 'All' : 'Starting soon')
            }
            className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
              timeFilter === 'Starting soon'
                ? 'border-[#ef4444] bg-[#ef4444]/15 text-white'
                : 'border-[#ef4444]/30 bg-[#141416] text-rose-200 hover:border-[#ef4444]/60'
            }`}
          >
            <span className="h-1.5 w-1.5 rounded-full bg-[#ef4444]" />
            <span>Starting soon</span>
            <span className="text-[11px] text-zinc-400">{bucketCounts['Starting soon']}</span>
          </button>

          {['Morning', 'Afternoon', 'Evening', 'Night'].map((slot) => {
            const active = timeFilter === slot;
            const count = bucketCounts[slot] || 0;
            return (
              <button
                key={slot}
                type="button"
                onClick={() => setTimeFilter(active ? 'All' : slot)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-black'
                    : 'border border-white/10 bg-[#141416] text-zinc-300 hover:border-white/25 hover:text-white'
                }`}
              >
                <span>{slot}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? 'bg-black/10 text-black' : 'bg-white/10 text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </section>

        {/* Secondary Filter & Search Cinemas Row */}
        <section className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setReachInTime((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                reachInTime
                  ? 'border-white bg-white text-black'
                  : 'border-white/10 bg-[#141416] text-zinc-300 hover:border-white/25'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>Reach in time</span>
            </button>

            <div className="relative">
              <select
                value={formatFilter}
                onChange={(e) => setFormatFilter(e.target.value)}
                aria-label="Special formats"
                className="appearance-none rounded-full border border-white/10 bg-[#141416] py-2 pr-8 pl-4 text-xs font-medium text-zinc-200 focus:outline-none cursor-pointer hover:border-white/25"
              >
                <option value="All">Special formats</option>
                <option value="2D">2D</option>
                <option value="3D">3D</option>
                <option value="IMAX">IMAX</option>
                <option value="4DX">4DX</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            </div>

            <div className="relative">
              <select
                value={facilityFilter}
                onChange={(e) => setFacilityFilter(e.target.value)}
                aria-label="Other filters"
                className="appearance-none rounded-full border border-white/10 bg-[#141416] py-2 pr-8 pl-4 text-xs font-medium text-zinc-200 focus:outline-none cursor-pointer hover:border-white/25"
              >
                <option value="All">Other filters</option>
                <option value="Dolby Atmos">Dolby Atmos</option>
                <option value="Recliner">Recliner</option>
                <option value="Parking">Parking</option>
                <option value="Food Court">Food Court</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort by"
                className="appearance-none rounded-full border border-white/10 bg-[#141416] py-2 pr-8 pl-4 text-xs font-medium text-zinc-200 focus:outline-none cursor-pointer hover:border-white/25"
              >
                <option value="best">Sort by</option>
                <option value="distance">Nearest first</option>
                <option value="price">Lowest price</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            </div>
          </div>

          <div className="relative w-full lg:w-[280px]">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cinemas"
              className="h-10 w-full rounded-full border border-white/10 bg-[#141416] pr-4 pl-10 text-xs text-white placeholder-zinc-500 focus:border-white/25 focus:outline-none"
            />
          </div>
        </section>

        {/* Theatre & Showtime Cards */}
        <section className="mt-7 space-y-4">
          {theatresWithShows.length > 0 ? (
            theatresWithShows.map(({ theatre, shows: theatreShows }) => (
              <div
                key={theatre.id}
                className="rounded-3xl border border-white/[0.08] bg-[#141416] p-5 sm:p-6"
              >
                <div className="flex flex-col gap-3 border-b border-white/[0.06] pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">{theatre.name}</h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                      <MapPin className="h-3.5 w-3.5 text-[#ef4444]" />
                      {theatre.address} · {theatre.distanceKm} km away
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {theatre.facilities.map((fac) => (
                      <span
                        key={fac}
                        className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-zinc-300"
                      >
                        <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                        {fac}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-3">
                  {theatreShows.map((show) => (
                    <button
                      key={show.id}
                      type="button"
                      onClick={() => handleSelectShow(show.id)}
                      className="group flex min-w-[148px] flex-col items-start rounded-2xl border border-white/10 bg-[#0a0a0b] px-4 py-3 text-left transition-all hover:border-[#ef4444]/60 hover:bg-[#18181b] cursor-pointer"
                    >
                      <div className="flex w-full items-center justify-between gap-2">
                        <span className="text-sm font-bold text-white group-hover:text-[#ef4444]">
                          {show.time}
                        </span>
                        <span className="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-zinc-200">
                          {show.format}
                        </span>
                      </div>
                      <div className="mt-1.5 flex items-center gap-2 text-[11px]">
                        <span className="font-semibold text-zinc-300">₹{show.basePrice}</span>
                        <span
                          className={
                            show.availability === 'Almost Full'
                              ? 'text-rose-400'
                              : show.availability === 'Filling Fast'
                                ? 'text-amber-300'
                                : 'text-emerald-400'
                          }
                        >
                          · {show.availability}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#141416] py-16 text-center">
              <Calendar className="h-9 w-9 text-zinc-600" />
              <p className="mt-3 text-base font-semibold text-white">
                No showtimes match your filters
              </p>
              <p className="mt-1 text-sm text-zinc-400">
                Try another time slot, date, or clear your cinema filters.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
