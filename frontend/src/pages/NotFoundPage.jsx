import { Link } from 'react-router-dom';
import { Movie, ArrowLeft } from 'iconoir-react';

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-5 py-16 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#141416] text-[#ef4444]">
        <Movie className="h-8 w-8" />
      </div>
      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#ef4444]">404 Error</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        Page not found
      </h1>
      <p className="mt-3 text-sm text-zinc-400">
        The screen or showtime you are looking for does not exist or has moved.
      </p>
      <Link
        to="/"
        className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-rose-600 active:scale-95"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to SeatSphere</span>
      </Link>
    </main>
  );
}
