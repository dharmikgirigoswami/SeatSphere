import { Xmark, Clock, MapPin, QrCode } from 'iconoir-react';
import { CINEMAS } from '../data/movies';

const SAMPLE_SHOWTIMES = ['10:30 AM', '01:45 PM', '04:50 PM', '07:30 PM', '10:15 PM'];

export function SignInModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          aria-label="Close modal"
        >
          <Xmark className="h-4 w-4" />
        </button>

        <h2 className="text-xl font-bold text-white">Sign in to SeatSphere</h2>
        <p className="mt-1 text-sm text-zinc-400">
          Save your favorite cinemas and get instant e-tickets.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onClose();
          }}
          className="mt-5 space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-zinc-400">
              Email or mobile number
            </label>
            <input
              type="text"
              required
              placeholder="you@example.com"
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-white/30 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-full bg-white py-2.5 text-sm font-semibold text-black transition-opacity hover:opacity-90 cursor-pointer"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}

export function MovieDetailModal({ movie, selectedCity, onClose }) {
  if (!movie) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
          aria-label="Close movie details"
        >
          <Xmark className="h-4 w-4" />
        </button>

        <div className="flex flex-col gap-5 sm:flex-row">
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-black">
                {movie.rating}
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-xs text-zinc-300">
                {movie.language}
              </span>
              <span className="flex items-center gap-1 text-xs text-zinc-400">
                <Clock className="h-3.5 w-3.5" />
                {movie.duration}
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-white">{movie.title}</h2>
            <p className="mt-1 text-sm text-zinc-400">{movie.tagline}</p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {movie.genres.map((g) => (
                <span
                  key={g}
                  className="rounded-full border border-white/10 px-2.5 py-0.5 text-xs text-zinc-300"
                >
                  {g}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-white/10 pt-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-white">
            <QrCode className="h-4 w-4 text-[#ef4444]" />
            Showtimes in {selectedCity} today
          </h3>

          <div className="mt-3 space-y-3">
            {CINEMAS.slice(0, 3).map((cinema) => (
              <div
                key={cinema.id}
                className="rounded-2xl border border-white/[0.08] bg-[#0a0a0b] p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-white">{cinema.name}</p>
                  <span className="flex items-center gap-1 text-xs text-zinc-400">
                    <MapPin className="h-3 w-3 text-[#ef4444]" />
                    {cinema.distance}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {SAMPLE_SHOWTIMES.map((time) => (
                    <button
                      key={time}
                      type="button"
                      className="rounded-xl border border-white/15 bg-[#141416] px-3 py-1.5 text-xs font-medium text-emerald-400 transition-colors hover:border-emerald-400/50 hover:bg-emerald-500/10 cursor-pointer"
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
