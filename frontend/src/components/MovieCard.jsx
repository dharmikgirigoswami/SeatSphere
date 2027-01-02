import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight, Star, QrCode } from 'iconoir-react';
import FlipCard from './FlipCard';

export default function MovieCard({ movie, showDetailsButton = false }) {
  const [imgFailed, setImgFailed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const navigate = useNavigate();
  const showImage = Boolean(movie.posterImage) && !imgFailed;
  const [c1, c2, c3] = movie.palette || ['#18181b', '#27272a', '#ef4444'];

  const handleOpenDetails = (e) => {
    e?.stopPropagation();
    navigate(`/movies/${movie.id}`);
  };

  const handleBookTickets = (e) => {
    e?.stopPropagation();
    navigate(`/book/${movie.id}`);
  };

  const frontFace = (
    <div className="relative h-full w-full">
      {showImage ? (
        <>
          {!imgLoaded && <div className="absolute inset-0 animate-pulse bg-[#18181b]" />}
          <img
            src={movie.posterImage}
            alt={movie.title}
            loading="lazy"
            onLoad={() => setImgLoaded(true)}
            onError={() => setImgFailed(true)}
            className={`h-full w-full object-cover transition-opacity duration-500 ${
              imgLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        </>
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

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/90 via-black/45 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      {/* Certification Badge */}
      <span className="absolute top-3 left-3 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold tracking-tight text-black shadow-md">
        {movie.rating}
      </span>

      {movie.voteAverage ? (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[11px] font-semibold text-amber-300 backdrop-blur-md">
          <Star className="h-3 w-3 fill-amber-300" />
          {movie.voteAverage}
        </span>
      ) : (
        movie.status === 'Coming Soon' && (
          <span className="absolute top-3 right-3 rounded-full bg-[#ef4444] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white shadow-md">
            Soon
          </span>
        )
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 p-3.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-300">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3 text-zinc-400" />
            {movie.duration}
          </span>
        </div>
      </div>
    </div>
  );

  const backFace = (
    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#1a1a1f] via-[#141416] to-[#0a0a0b] p-4 text-left">
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white">
            {movie.rating}
          </span>
          {movie.voteAverage && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300">
              <Star className="h-3 w-3 fill-amber-300" />
              {movie.voteAverage}
            </span>
          )}
        </div>

        <h3 className="mt-2.5 line-clamp-2 text-sm font-extrabold leading-snug text-white">
          {movie.title}
        </h3>
        <p className="mt-1 text-[11px] text-zinc-400">
          {movie.language} · {movie.releaseYear} · {movie.duration}
        </p>

        <div className="mt-2 flex flex-wrap gap-1">
          {(movie.genres || []).slice(0, 3).map((g) => (
            <span
              key={g}
              className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-zinc-300"
            >
              {g}
            </span>
          ))}
        </div>

        <p className="mt-2.5 line-clamp-4 text-[11.5px] leading-relaxed text-zinc-300">
          {movie.synopsis || movie.tagline}
        </p>
      </div>

      <div
        className="space-y-1.5 pt-2"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {movie.status === 'Now Showing' && (
          <button
            type="button"
            onClick={handleBookTickets}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[#ef4444] py-2 text-[11.5px] font-semibold text-white shadow-md shadow-[#ef4444]/20 transition-colors hover:bg-[#dc2626] cursor-pointer"
          >
            <QrCode className="h-3.5 w-3.5" />
            Book Tickets
          </button>
        )}
        <button
          type="button"
          onClick={handleOpenDetails}
          className="flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-white/15 cursor-pointer"
        >
          <span>View Details</span>
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="group relative flex flex-col text-left">
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleOpenDetails}
        className="cursor-pointer"
      >
        <FlipCard
          front={frontFace}
          back={backFace}
          flipped={isHovered}
          flipOnClick={false}
          draggable={false}
          width="100%"
          height="auto"
          aspectRatio="2 / 3"
          radius={16}
          background="#141416"
          tiltMax={10}
          hoverScale={1.02}
          glareOpacity={0.18}
          ariaLabel={`${movie.title} — hover for details, click to open`}
        />
      </div>

      {/* Title & metadata below card */}
      <div className="mt-2.5 px-0.5">
        <button
          type="button"
          onClick={handleOpenDetails}
          className="block w-full truncate text-left text-[14.5px] font-semibold text-zinc-100 transition-colors duration-200 hover:text-[#ef4444] cursor-pointer"
        >
          {movie.title}
        </button>
        <p className="mt-0.5 truncate text-[12.5px] text-zinc-400">
          {movie.language} · {(movie.genres || []).slice(0, 2).join(', ')}
        </p>

        {showDetailsButton && (
          <button
            type="button"
            onClick={handleOpenDetails}
            className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-white/10 bg-[#141416] py-2 text-xs font-semibold text-white transition-all duration-200 hover:border-[#ef4444]/60 hover:bg-[#ef4444] active:scale-[0.98] cursor-pointer"
          >
            <span>View Details</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
