import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Xmark, ArrowRight, WarningCircle, Refresh } from 'iconoir-react';
import NavTabs from '../components/NavTabs';
import FilterBar from '../components/FilterBar';
import MovieCard from '../components/MovieCard';
import CinemasView from '../components/CinemasView';
import { MovieGridSkeleton } from '../components/MovieSkeleton';
import BorderGlow from '../components/BorderGlow';
import { useAppData } from '../context/AppDataContext';

export default function HomePage() {
  const {
    selectedCity,
    nowPlayingMovies,
    trendingMovies,
    moviesLoading,
    moviesError,
    refreshMovies,
  } = useAppData();

  const [activeTab, setActiveTab] = useState('movies');
  const [selectedFilter, setSelectedFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const sourceList = activeTab === 'new-releases' ? trendingMovies : nowPlayingMovies;

  const filteredMovies = useMemo(() => {
    return sourceList.filter((movie) => {
      if (selectedFilter !== 'All') {
        const matchesLang = movie.language === selectedFilter;
        const matchesGenre = (movie.genres || []).includes(selectedFilter);
        if (!matchesLang && !matchesGenre) return false;
      }

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const inTitle = movie.title.toLowerCase().includes(q);
        const inLang = (movie.language || '').toLowerCase().includes(q);
        const inGenre = (movie.genres || []).some((g) => g.toLowerCase().includes(q));
        if (!inTitle && !inLang && !inGenre) return false;
      }

      return true;
    });
  }, [sourceList, selectedFilter, searchQuery]);

  const heroTitlePrefix =
    activeTab === 'cinemas'
      ? `Cinemas in ${selectedCity}`
      : activeTab === 'new-releases'
        ? `Trending in ${selectedCity}`
        : `Movies in ${selectedCity}`;

  const heroTitleAccent = activeTab === 'new-releases' ? 'this week.' : 'today.';

  const featuredTitles = sourceList
    .slice(0, 3)
    .map((m) => m.title)
    .join(', ');

  return (
    <main className="mx-auto max-w-[1320px] px-5 pb-20 sm:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <NavTabs activeTab={activeTab} onChangeTab={setActiveTab} />
        {activeTab !== 'cinemas' && (
          <div className="mt-0 mb-6 w-full sm:mt-4 sm:mb-10 sm:w-[320px]">
            <BorderGlow
              borderRadius={999}
              backgroundColor="#141416"
              glowColor="275 95 75"
              glowRadius={28}
              glowIntensity={1.1}
              edgeSensitivity={5}
              coneSpread={35}
              animated={true}
              restingOpacity={0.35}
              colors={['#c084fc', '#f472b6', '#38bdf8']}
            >
              <div className="relative w-full">
                <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search movies"
                  aria-label="Search movies"
                  className="h-11 w-full rounded-full bg-transparent pr-10 pl-11 text-[14px] text-white placeholder-zinc-500 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3.5 -translate-y-1/2 rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
                  >
                    <Xmark className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </BorderGlow>
          </div>
        )}
      </div>

      {/* Hero Section */}
      <section className="mb-8 animate-fade-up">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-zinc-400">
          PICK A MOVIE, WE&apos;LL FIND THE SEATS
        </p>

        <h1 className="mt-2.5 text-4xl font-extrabold tracking-[-0.03em] text-white sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
          {heroTitlePrefix} <span className="text-[#ef4444]">{heroTitleAccent}</span>
        </h1>

        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <p className="max-w-[580px] text-[14.5px] leading-[1.6] text-zinc-400">
            {nowPlayingMovies.length > 0 ? (
              <>
                {nowPlayingMovies.length} movies are showing in {selectedCity} right now.
                {featuredTitles && (
                  <>
                    {' '}
                    Featured: <span className="text-zinc-300">{featuredTitles}</span> and more.
                  </>
                )}
              </>
            ) : (
              `Discover movies showing in ${selectedCity} today across multiple languages and formats.`
            )}
          </p>

          <Link
            to="/movies"
            className="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-[#141416] px-4 py-2 text-xs font-semibold text-zinc-300 transition-all duration-200 hover:border-white/25 hover:text-white active:scale-95"
          >
            <span>View all movies</span>
            <ArrowRight className="h-3.5 w-3.5 text-[#ef4444]" />
          </Link>
        </div>
      </section>

      {activeTab === 'cinemas' ? (
        <CinemasView selectedCity={selectedCity} />
      ) : (
        <>
          <section className="mb-7">
            <FilterBar selectedFilter={selectedFilter} onSelectFilter={setSelectedFilter} />
          </section>

          {moviesLoading ? (
            <MovieGridSkeleton count={10} />
          ) : moviesError ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-rose-500/25 bg-[#141416] py-16 text-center px-4">
              <WarningCircle className="h-9 w-9 text-[#ef4444]" />
              <p className="mt-3 text-base font-semibold text-white">
                Could not load live movies
              </p>
              <p className="mt-1 max-w-md text-sm text-zinc-400">{moviesError}</p>
              <button
                type="button"
                onClick={refreshMovies}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-5 py-2 text-xs font-semibold text-white hover:bg-[#dc2626] cursor-pointer"
              >
                <Refresh className="h-3.5 w-3.5" />
                Retry
              </button>
            </div>
          ) : filteredMovies.length > 0 ? (
            <section
              aria-label="Movies grid"
              className="animate-fade-up grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-x-5"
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
