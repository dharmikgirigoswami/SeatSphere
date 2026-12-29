import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, MapPin, ArrowRight } from 'lucide-react';

export default function MovieCard({ movie, showDetailsButton = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  const navigate = useNavigate();
  const showImage = Boolean(movie.posterImage) && !imgFailed;
  const [c1, c2, c3] = movie.palette || ['#18181b', '#27272a', '#ef4444'];

  const handleOpen = () => {
    navigate(`/movies/${movie.id}`);
  };

  return (
    <div className="group relative flex flex-col text-left">
      {/* Poster Frame */}
      <button
        type="button"
        onClick={handleOpen}
        className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/[0.08] bg-[#141416] text-left transition-all duration-300 group-hover:scale-[1.02] group-hover:border-white/20 group-hover:shadow-2xl group-hover:shadow-black/70 focus:outline-none cursor-pointer"
      >
        {showImage ? (
          <img
            src={movie.posterImage}
            alt={movie.title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="relative flex h-full w-full flex-col justify-between p-5"
            style={{
              background: `radial-gradient(circle at 70% 25%, ${c3}33 0%, transparent 55%), linear-gradient(160deg, ${c2} 0%, ${c1} 65%, #09090b 100%)`,
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1px)',
                backgroundSize: '18px 18px',
              }}
            />
            <div className="relative mt-auto pt-12">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
                {movie.language}
              </p>
              <h3 className="mt-1.5 text-2xl font-extrabold leading-tight tracking-tight text-white">
                {movie.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/70">
                {movie.tagline}
              </p>
            </div>
          </div>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {/* Certification Badge */}
        <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold tracking-tight text-black shadow-md">
          {movie.rating}
        </span>

        {movie.status === 'Coming Soon' && (
          <span className="absolute top-3 right-3 rounded-full bg-[#ef4444] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-md">
            Soon
          </span>
        )}

        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-3.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          <p className="truncate text-sm font-semibold text-white">{movie.title}</p>
          <div className="mt-1 flex items-center gap-3 text-[11.5px] text-zinc-300">
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3 text-zinc-400" />
              {movie.duration}
            </span>
            {movie.cinemasCount > 0 && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[#ef4444]" />
                {movie.cinemasCount} cinemas
              </span>
            )}
          </div>
        </div>
      </button>

      {/* Title & metadata */}
      <div className="mt-2.5 px-0.5">
        <h3 className="truncate text-[14.5px] font-semibold text-zinc-100 transition-colors group-hover:text-white">
          {movie.title}
        </h3>
        <p className="mt-0.5 truncate text-[12.5px] text-zinc-400">
          {movie.language} · {movie.genres.slice(0, 2).join(', ')}
        </p>

        {showDetailsButton && (
          <button
            type="button"
            onClick={handleOpen}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/10 bg-[#141416] py-2 text-xs font-semibold text-white transition-colors hover:border-[#ef4444]/50 hover:bg-[#ef4444] cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
