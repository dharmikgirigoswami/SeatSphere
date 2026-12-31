import { useEffect, useMemo, useState } from 'react';
import { Search, X, SlidersHorizontal, ArrowUpDown, Film, AlertCircle, RefreshCw } from 'lucide-react';
import MovieCard from '../components/MovieCard';
import { MovieGridSkeleton } from '../components/MovieSkeleton';
import { useAppData } from '../context/AppDataContext';
import { movieApi } from '../services/movieApi';
import { LANGUAGES, GENRES } from '../data/movies';

export default function AllMoviesPage() {
  const {
    nowPlayingMovies,
    upcomingMovies,
    popularMovies,
    topRatedMovies,
    moviesLoading,
    moviesError,
    refreshMovies,
  } = useAppData();

  const [activeTab, setActiveTab] = useState('Now Showing');
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  const [languageFilter, setLanguageFilter] = useState('All');
  const [genreFilter, setGenreFilter] = useState('All');
  const [yearFilter, setYearFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('popularity');

  // Debounced live backend TMDB search
  useEffect(() => {
    const trimmed = search.trim();
    if (!trimmed) {
      setSearchResults(null);
      setSearchError('');
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      setSearchError('');
      try {
        const res = await movieApi.searchMovies(trimmed);
        if (!cancelled) {
          setSearchResults(res.results || []);
        }
      } catch (err) {
        if (!cancelled) {
          setSearchError(err.message || 'Search failed.');
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search]);

  const tabMovies = useMemo(() => {
    if (searchResults !== null) return searchResults;
    if (activeTab === 'Coming Soon') return upcomingMovies;
    if (activeTab === 'Popular') return popularMovies;
    if (activeTab === 'Top Rated') return topRatedMovies;
    return nowPlayingMovies;
  }, [searchResults, activeTab, nowPlayingMovies, upcomingMovies, popularMovies, topRatedMovies]);

  const years = useMemo(() => {
    const set = new Set(tabMovies.map((m) => String(m.releaseYear || 2026)));
    return Array.from(set).sort((a, b) => Number(b) - Number(a));
  }, [tabMovies]);

  const filteredMovies = useMemo(() => {
    const list = tabMovies.filter((m) => {
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (languageFilter !== 'All' && m.language !== languageFilter) return false;
      if (genreFilter !== 'All' && !(m.genres || []).includes(genreFilter)) return false;
      if (yearFilter !== 'All' && String(m.releaseYear) !== yearFilter) return false;
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popularity') {
        return (b.popularity || 0) - (a.popularity || 0);
      }
      return new Date(b.releaseDate || 0) - new Date(a.releaseDate || 0);
    });
  }, [tabMovies, statusFilter, languageFilter, genreFilter, yearFilter, sortBy]);

  const resetFilters = () => {
    setSearch('');
    setSearchResults(null);
    setLanguageFilter('All');
    setGenreFilter('All');
    setYearFilter('All');
    setStatusFilter('All');
  };

  const isLoading = moviesLoading || searching;
  const activeError = searchError || moviesError;

  return (
    <main className="mx-auto max-w-[1320px] px-5 pt-8 pb-20 sm:px-8">
      {/* Header & Tabs */}
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
            SEATSPHERE CATALOG · LIVE TMDB
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Explore <span className="text-[#ef4444]">Movies</span>
          </h1>
        </div>

        <div className="no-scrollbar inline-flex w-fit max-w-full items-center overflow-x-auto rounded-full border border-white/[0.08] bg-[#141416] p-1">
          {['Now Showing', 'Coming Soon', 'Popular', 'Top Rated'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                setActiveTab(tab);
                setStatusFilter('All');
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-[#262629] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Search + Filters Bar */}
      <section className="mt-8 rounded-2xl border border-white/[0.08] bg-[#141416] p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search live TMDB movies..."
              className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] pr-9 pl-10 text-sm text-white placeholder-zinc-500 focus:border-white/25 focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="md:col-span-2">
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              aria-label="Filter by language"
              className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-sm text-zinc-200 focus:border-white/25 focus:outline-none cursor-pointer"
            >
              <option value="All">All Languages</option>
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              aria-label="Filter by genre"
              className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-sm text-zinc-200 focus:border-white/25 focus:outline-none cursor-pointer"
            >
              <option value="All">All Genres</option>
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              aria-label="Filter by release year"
              className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-sm text-zinc-200 focus:border-white/25 focus:outline-none cursor-pointer"
            >
              <option value="All">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3 text-sm text-zinc-200 focus:border-white/25 focus:outline-none cursor-pointer"
            >
              <option value="All">Status: {activeTab}</option>
              <option value="Now Showing">Now Showing</option>
              <option value="Coming Soon">Coming Soon</option>
            </select>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-3.5 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#ef4444]" />
            <span>
              Showing <strong className="text-white">{filteredMovies.length}</strong> movie
              {filteredMovies.length === 1 ? '' : 's'}
            </span>
            {(search || languageFilter !== 'All' || genreFilter !== 'All' || yearFilter !== 'All' || statusFilter !== 'All') && (
              <button
                type="button"
                onClick={resetFilters}
                className="ml-2 text-[#ef4444] hover:underline cursor-pointer"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" />
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-white/10 bg-[#0a0a0b] px-2.5 py-1 text-xs font-medium text-white focus:outline-none cursor-pointer"
            >
              <option value="popularity">Popularity</option>
              <option value="releaseDate">Release Date</option>
            </select>
          </div>
        </div>
      </section>

      {/* Grid, Skeleton, Error, or Empty State */}
      <section className="mt-8">
        {isLoading ? (
          <MovieGridSkeleton count={10} />
        ) : activeError ? (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-rose-500/25 bg-[#141416] py-16 text-center px-4">
            <AlertCircle className="h-9 w-9 text-[#ef4444]" />
            <h2 className="mt-3 text-base font-semibold text-white">Unable to fetch movies</h2>
            <p className="mt-1 max-w-md text-sm text-zinc-400">{activeError}</p>
            <button
              type="button"
              onClick={refreshMovies}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-5 py-2 text-xs font-semibold text-white hover:bg-[#dc2626] cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        ) : filteredMovies.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-5">
            {filteredMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} showDetailsButton />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#141416] py-20 text-center">
            <Film className="h-10 w-10 text-zinc-600" />
            <h2 className="mt-3 text-lg font-semibold text-white">No movies found</h2>
            <p className="mt-1 max-w-md text-sm text-zinc-400">
              None of the movies match your current search or filter criteria.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black hover:opacity-90 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
