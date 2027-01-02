import { useState } from 'react';
import { Lock, Accessibility, ZoomIn, ZoomOut } from 'iconoir-react';

/**
 * Dynamic theatre-specific 2D seat map featuring:
 * - Category tier headers (PREMIUM PLUS ROWS / PRIME ROWS / CLASSIC ROWS)
 * - Row label & ticket price displayed on the left of every row
 * - Left, center & right seating blocks with realistic aisles
 * - Accessible, blocked, booked, locked, premium & available color legend
 * - Bottom curved screen with purple/red cinema glow
 * - Mobile-friendly horizontal scroll + zoom controls
 */
export default function SeatMap2D({
  layoutData,
  selectedSeatIds,
  onToggleSeat,
}) {
  const { rowConfigs = [], seats = [], screenPosition = 'bottom' } = layoutData;
  const [zoom, setZoom] = useState(1);
  const selectedSet = new Set(selectedSeatIds);

  const seatsByRow = new Map();
  seats.forEach((seat) => {
    if (!seatsByRow.has(seat.row)) seatsByRow.set(seat.row, []);
    seatsByRow.get(seat.row).push(seat);
  });

  const getSeatClasses = (seat, isSelected) => {
    if (seat.status === 'blocked') {
      return 'border-zinc-800 bg-zinc-900 text-zinc-600 cursor-not-allowed opacity-70';
    }
    if (seat.status === 'booked') {
      return 'border-zinc-600/50 bg-zinc-700/60 text-zinc-400 cursor-not-allowed';
    }
    if (seat.status === 'locked') {
      return 'border-zinc-600 bg-zinc-800/80 text-zinc-400 cursor-not-allowed';
    }
    if (isSelected) {
      return 'border-[#ef4444] bg-[#ef4444] text-white shadow-md shadow-[#ef4444]/40 scale-105 cursor-pointer';
    }
    if (seat.isAccessible) {
      return 'border-sky-400/80 bg-sky-500/10 text-sky-200 hover:bg-sky-500/25 hover:scale-105 cursor-pointer';
    }
    if (seat.category === 'Premium Plus') {
      return 'border-purple-400/80 bg-purple-500/10 text-purple-200 hover:border-purple-300 hover:bg-purple-500/25 hover:scale-105 cursor-pointer';
    }
    return 'border-emerald-500/75 bg-emerald-500/5 text-emerald-300 hover:border-emerald-400 hover:bg-emerald-500/20 hover:scale-105 cursor-pointer';
  };

  const ScreenBanner = (
    <div className={`flex flex-col items-center ${screenPosition === 'top' ? 'mb-9' : 'mt-12'}`}>
      <div className="h-3.5 w-4/5 max-w-[680px] rounded-t-[100%] border-t-[3px] border-[#ef4444]/90 bg-gradient-to-b from-purple-500/30 via-[#ef4444]/15 to-transparent shadow-[0_-14px_36px_rgba(168,85,247,0.3)]" />
      <p className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.32em] text-zinc-400">
        ALL EYES THIS WAY PLEASE
      </p>
    </div>
  );

  let lastCategory = null;

  return (
    <div className="w-full">
      {/* Zoom controls for desktop & mobile */}
      <div className="mb-4 flex items-center justify-end gap-1.5 text-xs">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.7, Number((z - 0.1).toFixed(1))))}
          aria-label="Zoom out seat map"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#141416] text-zinc-300 hover:border-white/25 hover:text-white cursor-pointer"
        >
          <ZoomOut className="h-3.5 w-3.5" />
        </button>
        <span className="w-11 text-center font-mono text-[11px] text-zinc-400">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(1))))}
          aria-label="Zoom in seat map"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-[#141416] text-zinc-300 hover:border-white/25 hover:text-white cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="w-full overflow-x-auto pb-4">
        <div
          className="mx-auto w-fit min-w-[760px] px-4 transition-transform duration-200 origin-top"
          style={{ transform: `scale(${zoom})` }}
        >
          {screenPosition === 'top' && ScreenBanner}

          <div className="space-y-2">
            {rowConfigs.map((rowCfg) => {
              const rowSeats = seatsByRow.get(rowCfg.rowLabel) || [];
              const aisles = new Set(rowCfg.aisleAfterCols || []);
              const showSectionHeader = rowCfg.category !== lastCategory;
              lastCategory = rowCfg.category;

              return (
                <div key={rowCfg.rowLabel}>
                  {showSectionHeader && (
                    <div className="mt-6 mb-2.5 flex items-center gap-3 first:mt-0">
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-zinc-300">
                        {rowCfg.category} Rows
                      </span>
                      <span className="h-px flex-1 bg-white/[0.08]" />
                      <span className="text-xs font-bold text-purple-300">
                        ₹{rowCfg.price}
                      </span>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    {/* Left Row Label + Price Tag */}
                    <div className="flex w-[76px] shrink-0 items-center justify-between pr-1">
                      <span className="w-5 text-xs font-extrabold text-zinc-200">
                        {rowCfg.rowLabel}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-zinc-400">
                        ₹{rowCfg.price}
                      </span>
                    </div>

                    {/* Seating Blocks */}
                    <div className="flex flex-1 items-center justify-center gap-1.5">
                      {rowSeats.map((seat) => {
                        const isSelected = selectedSet.has(seat.id);
                        const disabled = seat.status !== 'available';

                        return (
                          <div key={seat.id} className="flex items-center">
                            <button
                              type="button"
                              disabled={disabled}
                              onClick={() => onToggleSeat(seat)}
                              title={`${seat.label} · ${seat.category} · ₹${seat.price} (${seat.status}${seat.isAccessible ? ', accessible' : ''})`}
                              aria-label={`Seat ${seat.label}, ${seat.category}, ₹${seat.price}, ${seat.status}`}
                              className={`flex h-7 w-7 items-center justify-center rounded-md border text-[10px] font-bold transition-all duration-150 ${getSeatClasses(
                                seat,
                                isSelected
                              )}`}
                            >
                              {seat.status === 'locked' ? (
                                <Lock className="h-3 w-3" />
                              ) : seat.isAccessible ? (
                                <Accessibility className="h-3.5 w-3.5" />
                              ) : (
                                seat.numberLabel
                              )}
                            </button>

                            {aisles.has(seat.col) && (
                              <div className="w-5 sm:w-7" aria-hidden="true" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {screenPosition !== 'top' && ScreenBanner}
        </div>
      </div>
    </div>
  );
}
