import { LANGUAGES, GENRES } from '../data/movies';

export default function FilterBar({
  selectedFilter,
  onSelectFilter,
}) {
  return (
    <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
      {/* All pill */}
      <button
        type="button"
        onClick={() => onSelectFilter('All')}
        className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-200 active:scale-95 cursor-pointer ${
          selectedFilter === 'All'
            ? 'bg-white text-black shadow-sm'
            : 'border border-white/[0.08] bg-[#141416] text-zinc-300 hover:border-white/25 hover:bg-white/5 hover:text-white'
        }`}
      >
        All
      </button>

      {/* Languages */}
      {LANGUAGES.map((lang) => {
        const isActive = selectedFilter === lang;
        return (
          <button
            key={lang}
            type="button"
            onClick={() => onSelectFilter(isActive ? 'All' : lang)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-200 active:scale-95 cursor-pointer ${
              isActive
                ? 'bg-white text-black shadow-sm'
                : 'border border-white/[0.08] bg-[#141416] text-zinc-300 hover:border-white/25 hover:bg-white/5 hover:text-white'
            }`}
          >
            {lang}
          </button>
        );
      })}

      {/* Divider */}
      <span
        aria-hidden="true"
        className="mx-1 h-5 w-px shrink-0 bg-white/[0.12]"
      />

      {/* Genres */}
      {GENRES.map((genre) => {
        const isActive = selectedFilter === genre;
        return (
          <button
            key={genre}
            type="button"
            onClick={() => onSelectFilter(isActive ? 'All' : genre)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-200 active:scale-95 cursor-pointer ${
              isActive
                ? 'bg-white text-black shadow-sm'
                : 'border border-white/[0.08] bg-[#141416] text-zinc-300 hover:border-white/25 hover:bg-white/5 hover:text-white'
            }`}
          >
            {genre}
          </button>
        );
      })}
    </div>
  );
}
