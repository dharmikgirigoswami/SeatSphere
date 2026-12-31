import { Lock } from 'lucide-react';

/**
 * Reusable 2D cinema seat map.
 * Consumes normalized seat layout data from `buildSeatLayoutData()`,
 * which also provides `position3D` coordinates for future 3D seat views.
 */
export default function SeatMap2D({
  layoutData,
  selectedSeatIds,
  onToggleSeat,
}) {
  const { rows, cols, aisleAfterCol, seats } = layoutData;
  const seatMap = new Map(seats.map((s) => [s.id, s]));
  const selectedSet = new Set(selectedSeatIds);

  const getSeatClasses = (seat, isSelected) => {
    if (seat.status === 'booked') {
      return 'border-zinc-800 bg-zinc-900 text-zinc-700 cursor-not-allowed';
    }
    if (seat.status === 'locked') {
      return 'border-zinc-700/60 bg-zinc-800/40 text-zinc-500 cursor-not-allowed';
    }
    if (isSelected) {
      return 'border-[#ef4444] bg-[#ef4444] text-white shadow-md shadow-[#ef4444]/40 scale-105 cursor-pointer';
    }
    if (seat.category === 'Recliner') {
      return 'border-amber-500/40 bg-amber-500/10 text-amber-200 hover:scale-110 hover:border-amber-400 hover:bg-amber-500/25 active:scale-95 cursor-pointer';
    }
    if (seat.category === 'Premium') {
      return 'border-sky-500/40 bg-sky-500/10 text-sky-200 hover:scale-110 hover:border-sky-400 hover:bg-sky-500/25 active:scale-95 cursor-pointer';
    }
    return 'border-white/20 bg-[#18181b] text-zinc-300 hover:scale-110 hover:border-white/50 hover:bg-white/10 active:scale-95 cursor-pointer';
  };

  return (
    <div className="w-full overflow-x-auto pb-4">
      <div className="mx-auto min-w-[600px] max-w-[780px] px-2">
        {/* Curved Cinema Screen */}
        <div className="mb-10 flex flex-col items-center">
          <div className="h-3 w-4/5 rounded-t-[100%] border-t-4 border-[#ef4444]/80 bg-gradient-to-b from-[#ef4444]/20 to-transparent shadow-[0_-10px_28px_rgba(239,68,68,0.25)]" />
          <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-zinc-500">
            All eyes this way · Screen
          </p>
        </div>

        {/* Seat Rows */}
        <div className="space-y-2.5">
          {rows.map((rowLabel) => {
            const firstSeat = seatMap.get(`${rowLabel}1`);
            const isReclinerRow = firstSeat?.category === 'Recliner';

            return (
              <div
                key={rowLabel}
                className={`flex items-center justify-center gap-2 ${
                  isReclinerRow ? 'pt-3' : ''
                }`}
              >
                {/* Row Label Left */}
                <span className="w-6 text-center text-xs font-bold text-zinc-500">
                  {rowLabel}
                </span>

                <div className="flex items-center gap-1.5">
                  {Array.from({ length: cols }, (_, idx) => {
                    const col = idx + 1;
                    const seat = seatMap.get(`${rowLabel}${col}`);
                    if (!seat) return null;
                    const isSelected = selectedSet.has(seat.id);
                    const disabled =
                      seat.status === 'booked' || seat.status === 'locked';

                    return (
                      <div key={seat.id} className="flex items-center">
                        <button
                          type="button"
                          disabled={disabled}
                          onClick={() => onToggleSeat(seat)}
                          title={`${seat.id} · ${seat.category} · ₹${seat.price} (${seat.status})`}
                          aria-label={`Seat ${seat.id}, ${seat.category}, ₹${seat.price}, ${seat.status}`}
                          className={`flex h-8 w-8 items-center justify-center rounded-lg border text-[11px] font-semibold transition-all duration-150 ${getSeatClasses(
                            seat,
                            isSelected
                          )}`}
                        >
                          {seat.status === 'locked' ? (
                            <Lock className="h-3 w-3" />
                          ) : (
                            col
                          )}
                        </button>

                        {col === aisleAfterCol && (
                          <div className="w-6 sm:w-8" aria-hidden="true" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Row Label Right */}
                <span className="w-6 text-center text-xs font-bold text-zinc-500">
                  {rowLabel}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
