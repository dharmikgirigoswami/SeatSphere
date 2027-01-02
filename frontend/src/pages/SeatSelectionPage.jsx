import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { ArrowLeft, WarningCircle, QrCode, Sparks, Accessibility, Clock } from 'iconoir-react';
import { useAppData } from '../context/AppDataContext';
import { buildSeatLayoutData } from '../data/seatLayouts';
import SeatMap2D from '../components/SeatMap2D';

const CONVENIENCE_FEE_PER_TICKET = 30;
const GST_RATE = 0.18;
const LOCK_DURATION_SECONDS = 5 * 60;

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
  const [liveBooked, setLiveBooked] = useState(null);
  const [liveLocked, setLiveLocked] = useState(null);
  const [lockSecondsLeft, setLockSecondsLeft] = useState(LOCK_DURATION_SECONDS);

  const show = shows.find((s) => s.id === showId);
  const movie = show ? movies.find((m) => m.id === show.movieId) : null;
  const theatre = show ? theatres.find((t) => t.id === show.theatreId) : null;
  const layoutConfig = show
    ? screenLayouts.find((l) => l.id === show.screenId) || screenLayouts[0]
    : screenLayouts[0];

  // Real-time Socket.IO subscription for seat availability updates
  useEffect(() => {
    if (!showId) return undefined;
    const socket = io('/', { path: '/socket.io', transports: ['websocket', 'polling'] });
    socket.emit('show:join', showId);

    socket.on('seats:updated', (payload) => {
      if (payload?.showId !== showId) return;
      if (Array.isArray(payload.bookedSeats)) setLiveBooked(payload.bookedSeats);
      if (Array.isArray(payload.lockedSeats)) setLiveLocked(payload.lockedSeats);
    });

    return () => {
      socket.emit('show:leave', showId);
      socket.disconnect();
    };
  }, [showId]);

  // 5-minute temporary selection timer
  useEffect(() => {
    if (selectedSeats.length === 0) {
      setLockSecondsLeft(LOCK_DURATION_SECONDS);
      return undefined;
    }
    const timer = setInterval(() => {
      setLockSecondsLeft((prev) => {
        if (prev <= 1) {
          setSelectedSeats([]);
          setLimitWarning('Your 5-minute seat hold expired. Please select seats again.');
          return LOCK_DURATION_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [selectedSeats.length, setSelectedSeats]);

  const layoutData = useMemo(() => {
    if (!show) return null;
    return buildSeatLayoutData({
      layoutConfig,
      basePrice: show.basePrice,
      bookedSeatIds: liveBooked ?? show.bookedSeats ?? [],
      lockedSeatIds: liveLocked ?? show.lockedSeats ?? [],
    });
  }, [show, layoutConfig, liveBooked, liveLocked]);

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

  const maxSeats = layoutData.maxSeatsPerBooking || 8;
  const selectedSeatIds = selectedSeats.map((s) => s.id);

  const handleToggleSeat = (seat) => {
    if (seat.status !== 'available') return;
    setLimitWarning('');

    const exists = selectedSeats.some((s) => s.id === seat.id);
    if (exists) {
      setSelectedSeats(selectedSeats.filter((s) => s.id !== seat.id));
    } else {
      if (selectedSeats.length >= maxSeats) {
        setLimitWarning(`You can select a maximum of ${maxSeats} seats per booking.`);
        return;
      }
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const convenienceFee = selectedSeats.length * CONVENIENCE_FEE_PER_TICKET;
  const gstAmount = Math.round(convenienceFee * GST_RATE * 100) / 100;
  const totalPayable = Math.round((subtotal + convenienceFee + gstAmount) * 100) / 100;

  const formatTimer = (sec) =>
    `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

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

        <div className="flex flex-wrap items-center gap-2">
          {selectedSeats.length > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-500/10 px-4 py-2 text-xs font-semibold text-purple-200">
              <Clock className="h-3.5 w-3.5" />
              <span>Hold expires in {formatTimer(lockSecondsLeft)}</span>
            </div>
          )}
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-4 py-2 text-xs text-zinc-300">
            <Sparks className="h-3.5 w-3.5 text-[#ef4444]" />
            <span>Dynamic Layout · Max {maxSeats} seats</span>
          </div>
        </div>
      </div>

      {/* Seat Color & Category Legend */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#141416] px-5 py-3.5 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-zinc-300">
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-emerald-500/75 bg-emerald-500/5" />
            Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-purple-400/80 bg-purple-500/15" />
            Premium Plus
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-[#ef4444] bg-[#ef4444]" />
            Selected
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-zinc-600/50 bg-zinc-700/60" />
            Booked
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded border border-zinc-800 bg-zinc-900" />
            Blocked
          </span>
          <span className="flex items-center gap-1.5">
            <Accessibility className="h-3.5 w-3.5 text-sky-300" />
            Accessible
          </span>
        </div>

        <span className="text-[11px] text-zinc-500">
          Prices shown per row · Scroll/zoom on mobile
        </span>
      </div>

      {limitWarning && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs font-medium text-amber-300">
          <WarningCircle className="h-4 w-4 shrink-0" />
          <span>{limitWarning}</span>
        </div>
      )}

      {/* Dynamic Theatre Seat Map */}
      <section className="mt-8 rounded-3xl border border-white/[0.08] bg-[#0e0e11] py-7 px-3 sm:px-6 shadow-[inset_0_0_80px_rgba(168,85,247,0.04)]">
        <SeatMap2D
          layoutData={layoutData}
          selectedSeatIds={selectedSeatIds}
          onToggleSeat={handleToggleSeat}
        />
      </section>

      {/* Bottom Summary & Price Breakdown */}
      <div className="mt-6 flex flex-col gap-5 rounded-2xl border border-white/10 bg-[#141416] p-5 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Selected Seats ({selectedSeats.length}/{maxSeats})
          </p>
          {selectedSeats.length > 0 ? (
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {selectedSeats.map((s) => (
                <span
                  key={s.id}
                  className="rounded-lg border border-[#ef4444]/40 bg-[#ef4444]/15 px-2.5 py-1 text-xs font-semibold text-white"
                >
                  {s.label} · {s.category} · ₹{s.price}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-1 text-sm text-zinc-400">
              Select available seats above to see your price breakdown.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-end sm:gap-6">
          {selectedSeats.length > 0 && (
            <div className="space-y-1 text-xs text-zinc-400 sm:text-right">
              <p>
                Tickets ({selectedSeats.length}):{' '}
                <span className="font-semibold text-zinc-200">₹{subtotal}</span>
              </p>
              <p>
                Convenience fee:{' '}
                <span className="font-semibold text-zinc-200">₹{convenienceFee}</span> · GST:{' '}
                <span className="font-semibold text-zinc-200">₹{gstAmount.toFixed(2)}</span>
              </p>
              <p className="text-sm font-bold text-white">
                Total Payable: <span className="text-xl font-extrabold">₹{totalPayable.toFixed(2)}</span>
              </p>
            </div>
          )}

          <button
            type="button"
            disabled={selectedSeats.length === 0}
            onClick={handleContinue}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#ef4444] px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/25 transition-all hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <QrCode className="h-4 w-4" />
            Continue to Checkout
          </button>
        </div>
      </div>
    </main>
  );
}
