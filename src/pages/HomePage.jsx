import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, X, ArrowRight } from 'lucide-react';
import NavTabs from '../components/NavTabs';
import FilterBar from '../components/FilterBar';
import MovieCard from '../components/MovieCard';
import CinemasView from '../components/CinemasView';
import { useAppData } from '../context/AppDataContext';

export default function HomePage() {
  const { selectedCity, movies } = useAppData();
  const [activeTab, setActiveTab] = useState('movies');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredMovies = useMemo(() => {
    return movies.filter((movie) => {
      if (movie.status === 'Coming Soon') return false;
      if (activeTab === 'new-releases' && !movie.isNewRelease) return false;

      if (selectedFilter !== 'All') {
        const matchesLang = movie.language === selectedFilter;
        const matchesGenre = movie.genres.includes(selectedFilter);
        if (!matchesLang && !matchesGenre) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const inTitle = movie.title.toLowerCase().includes(q);
        const inLang = movie.language.toLowerCase().includes(q);
        const inGenre = movie.genres.some((g) => g.toLowerCase().includes(q));
        if (!inTitle && !inLang && !inGenre) return false;
      }

      return true;
    });
  }, [movies, activeTab, selectedFilter, searchQuery]);

  const heroTitlePrefix =
    activeTab === 'cinemas'
      ? `Cinemas in ${selectedCity}`
      : activeTab === 'new-releases'
        ? `New releases in ${selectedCity}`
        : `Movies in ${selectedCity}`;

  const heroTitleAccent = activeTab === 'new-releases' ? 'this week.' : 'today.';

  return (
    <main className="mx-auto max-w-[1320px] px-5 pb-20 sm:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <NavTabs activeTab={activeTab} onChangeTab={setActiveTab} />
        <Link
          to="/movies"
          className="mt-4 mb-10 inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 transition-colors hover:text-white"
        >
          <span>View all movies</span>
          <ArrowRight className="h-3.5 w-3.5 text-[#ef4444]" />
        </Link>
      </div>

      {/* Hero Section */}
      <section className="mb-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
          PICK A MOVIE, WE&apos;LL FIND THE SEATS
        </p>

        <h1 className="mt-2.5 text-4xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
          {heroTitlePrefix} <span className="text-[#ef4444]">{heroTitleAccent}</span>
        </h1>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[580px] text-[14.5px] leading-[1.6] text-zinc-400">
            On Sat 26 Dec, {movies.filter((m) => m.status === 'Now Showing').length} movies are
            showing in {selectedCity}, in Hindi, Gujarati, English, Malayalam, Telugu and 3 more. New
            this week: <span className="text-zinc-300">Irandu Vaanam, King, Athimanoharam</span> and
            1 more.
          </p>

          {activeTab !== 'cinemas' && (
            <div className="relative w-full lg:w-[340px]">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies"
                aria-label="Search movies"
                className="h-11 w-full rounded-full border border-white/10 bg-[#141416] pr-10 pl-11 text-[14px] text-white placeholder-zinc-500 transition-colors focus:border-white/25 focus:bg-[#18181b] focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {activeTab === 'cinemas' ? (
        <CinemasView selectedCity={selectedCity} />
      ) : (
        <>
          <section className="mb-7">
            <FilterBar selectedFilter={selectedFilter} onSelectFilter={setSelectedFilter} />
          </section>

          {filteredMovies.length > 0 ? (
            <section
              aria-label="Movies grid"
              className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-5"
            >
              {filteredMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </section>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-white/[0.08] bg-[#141416] py-16 text-center">
              <p className="text-base font-medium text-white">No movies match your filter</p>
              <p className="mt-1 text-sm text-zinc-400">
                Try clearing your search or selecting another language or genre.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedFilter('All');
                  setSearchQuery('');
                }}
                className="mt-5 rounded-full bg-white px-5 py-2 text-xs font-semibold text-black transition-opacity hover:opacity-90 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
