import { useEffect, useState } from 'react';
import { Xmark, AntennaSignal, Refresh, CheckCircle, Server } from 'iconoir-react';
import { useAppData } from '../context/AppDataContext';
import { movieApi } from '../services/movieApi';

export default function LiveDataModal({ isOpen, onClose }) {
  const { selectedCity, liveStatus, syncLiveData, moviesLoading, moviesError } = useAppData();
  const [backendHealth, setBackendHealth] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    movieApi
      .getHealth()
      .then((res) => setBackendHealth(res))
      .catch(() => setBackendHealth({ ok: false }));
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-3xl border border-white/10 bg-[#141416] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <Xmark className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <AntennaSignal className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-white">Live Backend &amp; Theatre Status</h2>
            <p className="text-xs text-zinc-400">
              TMDB API secured in Express backend · Cinemas via OpenStreetMap
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0b] p-3.5">
            <p className="text-[11px] text-zinc-400">Theatres ({selectedCity})</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
              <CheckCircle
                className={`h-3.5 w-3.5 ${
                  liveStatus.theatresSource === 'osm' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              />
              {liveStatus.theatresSource === 'osm'
                ? 'Live · OpenStreetMap'
                : 'Sample Fallback'}
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0a0a0b] p-3.5">
            <p className="text-[11px] text-zinc-400">Movies (Backend Proxy)</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
              <Server
                className={`h-3.5 w-3.5 ${
                  backendHealth?.ok && backendHealth?.tmdbConfigured
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}
              />
              {backendHealth?.ok && backendHealth?.tmdbConfigured
                ? 'Live · Express + TMDB'
                : 'Backend Offline'}
            </p>
          </div>
        </div>

        {moviesError && (
          <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {moviesError}
          </p>
        )}

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <p className="text-[11px] text-zinc-400">
            TMDB credentials are stored exclusively on the backend server.
          </p>
          <button
            type="button"
            disabled={moviesLoading}
            onClick={() => syncLiveData()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#ef4444] px-4 py-2 text-xs font-semibold text-white hover:bg-[#dc2626] disabled:opacity-50 cursor-pointer"
          >
            <Refresh className={`h-3.5 w-3.5 ${moviesLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
}
