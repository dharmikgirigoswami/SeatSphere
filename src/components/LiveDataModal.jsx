import { useState } from 'react';
import { X, Radio, RefreshCw, CheckCircle2, KeyRound, ExternalLink } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';

export default function LiveDataModal({ isOpen, onClose }) {
  const { selectedCity, tmdbKey, configureTmdbKey, liveStatus, syncLiveData } = useAppData();
  const [keyInput, setKeyInput] = useState(tmdbKey || '');

  if (!isOpen) return null;

  const handleSaveKey = async (e) => {
    e.preventDefault();
    await configureTmdbKey(keyInput);
  };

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
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Radio className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-lg font-bold text-white">Real-Time Movies & Theatres</h2>
            <p className="text-xs text-zinc-400">
              Live OpenStreetMap cinemas &amp; TMDB movie catalog
            </p>
          </div>
        </div>

        {/* Status Pills */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-[#0a0a0b] p-3.5">
            <p className="text-[11px] text-zinc-400">Theatres ({selectedCity})</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
              <CheckCircle2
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
            <p className="text-[11px] text-zinc-400">Movies Catalog</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${
                  liveStatus.moviesSource === 'tmdb' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              />
              {liveStatus.moviesSource === 'tmdb' ? 'Live · TMDB API' : 'Sample Fallback'}
            </p>
          </div>
        </div>

        {liveStatus.error && (
          <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            {liveStatus.error}
          </p>
        )}

        {/* TMDB API Key Form */}
        <form onSubmit={handleSaveKey} className="mt-5 space-y-3 border-t border-white/10 pt-5">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
              <KeyRound className="h-3.5 w-3.5 text-[#ef4444]" />
              TMDB API Key (for real-time movies &amp; trailers)
            </label>
            <a
              href="https://www.themoviedb.org/settings/api"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[11px] text-[#ef4444] hover:underline"
            >
              Get free key <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <input
            type="password"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
            placeholder="Paste your TMDB v3 API key..."
            className="h-10 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-3.5 text-sm text-white placeholder-zinc-500 focus:border-white/30 focus:outline-none"
          />

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="submit"
              disabled={liveStatus.syncing}
              className="flex-1 rounded-full bg-[#ef4444] py-2.5 text-xs font-semibold text-white hover:bg-[#dc2626] disabled:opacity-50 cursor-pointer"
            >
              {liveStatus.syncing ? 'Syncing...' : 'Save Key & Fetch Live Movies'}
            </button>
            <button
              type="button"
              disabled={liveStatus.syncing}
              onClick={() => syncLiveData(selectedCity)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0a0a0b] px-4 py-2.5 text-xs font-semibold text-white hover:border-white/30 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${liveStatus.syncing ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
