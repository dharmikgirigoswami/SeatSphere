import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Clock,
  Calendar,
  Play,
  Ticket,
  ArrowLeft,
  Film,
  Users,
  X,
  Star,
  AlertCircle,
} from 'lucide-react';
import { movieApi } from '../services/movieApi';
import MovieCard from '../components/MovieCard';
import { MovieDetailsSkeleton } from '../components/MovieSkeleton';

export default function MovieDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [credits, setCredits] = useState({ cast: [], crew: [] });
  const [videosData, setVideosData] = useState({ trailerKey: null, videos: [] });
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [trailerOpen, setTrailerOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function loadAllDetails() {
      setLoading(true);
      setError('');
      try {
        const [detailsRes, creditsRes, videosRes, recsRes] = await Promise.all([
          movieApi.getMovieDetails(id),
          movieApi.getMovieCredits(id).catch(() => ({ cast: [], crew: [] })),
          movieApi.getMovieVideos(id).catch(() => ({ trailerKey: null, videos: [] })),
          movieApi.getMovieRecommendations(id).catch(() => ({ results: [] })),
        ]);
        if (cancelled) return;
        setMovie(detailsRes);
        setCredits(creditsRes);
        setVideosData(videosRes);
        setRecommendations((recsRes.results || []).slice(0, 5));
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load movie details.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }
    loadAllDetails();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return <MovieDetailsSkeleton />;
  }

  if (error || !movie) {
    return (
      <main className="mx-auto max-w-[1320px] px-5 py-20 text-center sm:px-8">
        <AlertCircle className="mx-auto h-10 w-10 text-[#ef4444]" />
        <h1 className="mt-3 text-2xl font-bold text-white">
          {error || 'Movie not found'}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          The movie you are looking for could not be loaded.
        </p>
        <Link
          to="/movies"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Movies
        </Link>
      </main>
    );
  }

  const [c1, c2, c3] = movie.palette || ['#18181b', '#27272a', '#ef4444'];

  return (
    <main className="pb-20">
      {/* Backdrop Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        {movie.backdropImage ? (
          <img
            src={movie.backdropImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30"
          />
        ) : (
          <div
            className="absolute inset-0 opacity-50"
            style={{
              background: `radial-gradient(circle at 75% 20%, ${c3}44 0%, transparent 55%), linear-gradient(135deg, ${c2} 0%, ${c1} 55%, #0a0a0b 100%)`,
            }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/75 to-[#0a0a0b]/40" />

        <div className="relative mx-auto max-w-[1320px] px-5 pt-8 pb-12 sm:px-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#141416]/80 px-4 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition-colors hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </button>

          <div className="flex flex-col gap-8 md:flex-row md:items-end">
            {/* Poster */}
            <div className="w-48 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#141416] shadow-2xl sm:w-56">
              {movie.posterImage ? (
                <img
                  src={movie.posterImage}
                  alt={movie.title}
                  className="aspect-[2/3] w-full object-cover"
                />
              ) : (
                <div
                  className="flex aspect-[2/3] w-full flex-col justify-end p-5"
                  style={{
                    background: `linear-gradient(160deg, ${c2} 0%, ${c1} 70%, #09090b 100%)`,
                  }}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-white/60">
                    {movie.language}
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-white">{movie.title}</p>
                </div>
              )}
            </div>

            {/* Primary Info */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white px-3 py-0.5 text-xs font-bold text-black">
                  {movie.rating}
                </span>
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-0.5 text-xs font-medium text-zinc-200">
                  {movie.language}
                </span>
                {movie.voteAverage && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-0.5 text-xs font-semibold text-amber-300">
                    <Star className="h-3 w-3 fill-amber-300" />
                    {movie.voteAverage}/10
                  </span>
                )}
                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                    movie.status === 'Now Showing'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {movie.status}
                </span>
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {movie.title}
              </h1>
              <p className="mt-2 text-base text-zinc-300">{movie.tagline}</p>

              <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-[#ef4444]" />
                  {movie.duration}
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-[#ef4444]" />
                  {movie.releaseDate}
                </span>
                <span className="flex items-center gap-1.5">
                  <Film className="h-4 w-4 text-[#ef4444]" />
                  {(movie.genres || []).join(' · ')}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-zinc-400 mr-1">Formats:</span>
                {(movie.formats || ['2D']).map((fmt) => (
                  <span
                    key={fmt}
                    className="rounded-lg border border-white/15 bg-[#141416] px-2.5 py-1 text-xs font-semibold text-white"
                  >
                    {fmt}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {movie.status === 'Now Showing' ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/book/${movie.id}`)}
                    className="inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/25 transition-all hover:bg-[#dc2626] cursor-pointer"
                  >
                    <Ticket className="h-4 w-4" />
                    Book Tickets
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141416] px-6 py-3 text-sm font-semibold text-zinc-300">
                    Releasing {movie.releaseDate}
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#141416] px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-white/30 hover:bg-[#1c1c1f] cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-white" />
                  Watch Trailer
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Details Body */}
      <div className="mx-auto max-w-[1320px] px-5 pt-10 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <section>
              <h2 className="text-xl font-bold text-white">About the movie</h2>
              <p className="mt-3 text-[15px] leading-relaxed text-zinc-300">
                {movie.synopsis}
              </p>
            </section>

            <section>
              <h2 className="text-xl font-bold text-white">Official Trailer &amp; Videos</h2>
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="group relative mt-4 flex h-56 w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#141416] text-left cursor-pointer"
                style={{
                  background: `radial-gradient(circle at center, ${c3}33 0%, #141416 70%)`,
                }}
              >
                <div className="flex flex-col items-center gap-3 text-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#ef4444] text-white shadow-xl transition-transform duration-200 group-hover:scale-110">
                    <Play className="h-6 w-6 fill-white ml-0.5" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {movie.title} — Official Trailer
                    </p>
                    <p className="text-xs text-zinc-400">
                      {videosData.trailerKey
                        ? `Watch YouTube Trailer (${videosData.videos.length} videos available)`
                        : 'No official YouTube trailer available'}
                    </p>
                  </div>
                </div>
              </button>
            </section>
          </div>

          <aside className="space-y-6 rounded-2xl border border-white/[0.08] bg-[#141416] p-6 h-fit">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-white">
                <Users className="h-4 w-4 text-[#ef4444]" />
                Cast
              </h2>
              <div className="mt-4 space-y-3">
                {credits.cast.length > 0 ? (
                  credits.cast.map((person) => (
                    <div
                      key={`${person.name}-${person.role}`}
                      className="flex items-center justify-between gap-3 border-b border-white/[0.05] pb-2.5 last:border-0 last:pb-0"
                    >
                      <span className="text-sm font-medium text-white">{person.name}</span>
                      <span className="text-xs text-zinc-400 text-right">{person.role}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-zinc-500">Cast information unavailable.</p>
                )}
              </div>
            </div>

            {credits.crew.length > 0 && (
              <div className="border-t border-white/[0.08] pt-5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-400">
                  Crew
                </h3>
                <div className="mt-3 space-y-2.5">
                  {credits.crew.map((person) => (
                    <div
                      key={`${person.name}-${person.role}`}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="font-medium text-zinc-200">{person.name}</span>
                      <span className="text-xs text-zinc-400">{person.role}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>

        {/* Recommended / Similar Movies */}
        {recommendations.length > 0 && (
          <section className="mt-16">
            <h2 className="mb-6 text-xl font-bold text-white">Recommended &amp; Similar Movies</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {recommendations.map((m) => (
                <MovieCard key={m.id} movie={m} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Trailer Modal */}
      {trailerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setTrailerOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl overflow-hidden rounded-3xl border border-white/15 bg-[#141416] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
              <p className="font-semibold text-white">{movie.title} — Official Trailer</p>
              <button
                type="button"
                onClick={() => setTrailerOpen(false)}
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {videosData.trailerKey ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  title={`${movie.title} Trailer`}
                  src={`https://www.youtube.com/embed/${videosData.trailerKey}?autoplay=1`}
                  className="h-full w-full"
                  allow="autoplay; encrypted-media"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="flex aspect-video w-full flex-col items-center justify-center p-8 text-center">
                <p className="text-base font-semibold text-white">
                  No YouTube trailer available for this title
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
