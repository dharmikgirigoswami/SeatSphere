import { useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle, Ticket, Sparkles } from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { buildSeatLayoutData, SEAT_CATEGORIES } from '../data/seatLayouts';
import SeatMap2D from '../components/SeatMap2D';

const MAX_SEATS = 8;

export default function SeatSelectionPage() {
  const { showId } = useParams();
  const navigate = useNavigate();
  const {
    shows,
    movies,
    theatres,
    screenLayouts,
    selectedSeats,
    setSelectedSeats,
    setSelectedShowId,
  } = useAppData();

  const [limitWarning, setLimitWarning] = useState('');

  const show = shows.find((s) => s.id === showId);
  const movie = show ? movies.find((m) => m.id === show.movieId) : null;
  const theatre = show ? theatres.find((t) => t.id === show.theatreId) : null;
  const layoutConfig = show
    ? screenLayouts.find((l) => l.id === show.screenId) || screenLayouts[0]
    : screenLayouts[0];

  const layoutData = useMemo(() => {
    if (!show) return null;
    return buildSeatLayoutData({
      layoutConfig,
      basePrice: show.basePrice,
      bookedSeatIds: show.bookedSeats || [],
      lockedSeatIds: show.lockedSeats || [],
    });
  }, [show, layoutConfig]);

  if (!show || !movie || !theatre || !layoutData) {
    return (
      <main className="mx-auto max-w-[1320px] px-5 py-20 text-center sm:px-8">
        <h1 className="text-2xl font-bold text-white">Showtime not found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Please pick a movie and showtime first.
        </p>
        <Link
          to="/movies"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black"
        >
          Explore Movies
        </Link>
      </main>
    );
  }

  const selectedSeatIds = selectedSeats.map((s) => s.id);

  const handleToggleSeat = (seat) => {
    if (seat.status !== 'available') return;
    setLimitWarning('');

    const exists = selectedSeats.some((s) => s.id === seat.id);
    if (exists) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= MAX_SEATS) {
        setLimitWarning(`You can select a maximum of ${MAX_SEATS} seats per booking.`);
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const totalAmount = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const handleContinue = () => {
    if (selectedSeats.length === 0) return;
    setSelectedShowId(show.id);
    navigate('/checkout');
  };

  return (
    <main className="mx-auto max-w-[1320px] px-5 pt-7 pb-24 sm:px-8">
      {/* Top Info Bar */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => navigate(`/book/${movie.id}`)}
            className="mb-3 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Change Showtime
          </button>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            {movie.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {theatre.name} · <span className="text-zinc-200">{layoutData.screenName}</span> ·{' '}
            {show.date} at <span className="font-semibold text-white">{show.time}</span> ({show.format})
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-4 py-2 text-xs text-zinc-300 w-fit">
          <Sparkles className="h-3.5 w-3.5 text-[#ef4444]" />
          <span>2D Interactive Seat Map · Max {MAX_SEATS} seats</span>
        </div>
      </div>

      {/* Category & Status Legends */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#141416] px-5 py-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          {Object.values(SEAT_CATEGORIES).map((cat) => (
            <div key={cat.id} className="flex items-center gap-2">
              <span
                className={`h-4 w-4 rounded border ${
                  cat.id === 'Recliner'
                    ? 'border-amber-500/50 bg-amber-500/15'
                    : cat.id === 'Premium'
                      ? 'border-sky-500/50 bg-sky-500/15'
                      : 'border-white/25 bg-[#18181b]'
                }`}
              />
              <span className="text-zinc-300">
                {cat.label}{' '}
                <strong className="text-white">₹{layoutData.categoryPrices[cat.id]}</strong>
              </span>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-zinc-400">
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-white/25 bg-[#18181b]" />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-[#ef4444] bg-[#ef4444]" />
            Selected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-zinc-800 bg-zinc-900" />
            Booked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-zinc-700 bg-zinc-800/40" />
            Locked
          </span>
        </div>
      </div>

      {limitWarning && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-300">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{limitWarning}</span>
        </div>
      )}

      {/* 2D Seat Map */}
      <section className="mt-8 rounded-3xl border border-white/[0.08] bg-[#101012] py-8 px-3 sm:px-6">
        <SeatMap2D
          layoutData={layoutData}
          selectedSeatIds={selectedSeatIds}
          onToggleSeat={handleToggleSeat}
        />
      </section>

      {/* Bottom Summary Bar */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#141416] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Selected Seats ({selectedSeats.length}/{MAX_SEATS})
          </p>
          {selectedSeats.length > 0 ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              {selectedSeats.map((s) => (
                <span
                  key={s.id}
                  className="rounded-lg border border-[#ef4444]/40 bg-[#ef4444]/15 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  {s.id} ({s.category})
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-sm text-zinc-400">
              Tap available seats above to select them.
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-5 sm:justify-end">
          <div className="text-right">
            <p className="text-xs text-zinc-400">Total Amount</p>
            <p className="text-2xl font-extrabold text-white">₹{totalAmount}</p>
          </div>

          <button
            type="button"
            disabled={selectedSeats.length === 0}
            onClick={handleContinue}
            className="inline-flex items-center gap-2 rounded-full bg-[#ef4444] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/25 transition-all hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <Ticket className="h-4 w-4" />
            Continue to Checkout
          </button>
        </div>
      </div>
    </main>
  );
}
