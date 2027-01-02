import { MapPin, ModernTv, Navigator } from 'iconoir-react';
import { useAppData } from '../context/AppDataContext';

export default function CinemasView({ selectedCity }) {
  const { theatres } = useAppData();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {theatres.map((cinema) => (
        <div
          key={cinema.id}
          className="group flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#141416] p-5 transition-colors hover:border-white/20 hover:bg-[#18181b]"
        >
          <div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[16px] font-semibold text-white">{cinema.name}</h3>
              <span className="shrink-0 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11.5px] font-medium text-zinc-300">
                {cinema.screens} screens
              </span>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-zinc-400">
              <MapPin className="h-3.5 w-3.5 text-[#ef4444]" />
              <span>{cinema.address.replace('Surat', selectedCity)}</span>
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] pt-4">
            <div className="flex flex-wrap gap-1.5">
              {cinema.formats.map((fmt) => (
                <span
                  key={fmt}
                  className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300"
                >
                  <ModernTv className="h-3 w-3 text-zinc-400" />
                  {fmt}
                </span>
              ))}
            </div>
            <span className="inline-flex items-center gap-1 text-[12px] text-zinc-400">
              <Navigator className="h-3 w-3" />
              {cinema.distanceKm} km
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
