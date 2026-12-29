import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Ticket,
  AlertCircle,
} from 'lucide-react';
import { useAppData } from '../context/AppDataContext';
import { useAuth } from '../context/AuthContext';

const CONVENIENCE_FEE_PER_TICKET = 30;
const GST_RATE = 0.18;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    shows,
    movies,
    theatres,
    screenLayouts,
    selectedShowId,
    selectedSeats,
    setSelectedSeats,
    createBooking,
  } = useAppData();

  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.mobile || '');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  const show = shows.find((s) => s.id === selectedShowId);
  const movie = show ? movies.find((m) => m.id === show.movieId) : null;
  const theatre = show ? theatres.find((t) => t.id === show.theatreId) : null;
  const screen = show
    ? screenLayouts.find((l) => l.id === show.screenId) || screenLayouts[0]
    : null;

  if (confirmedBooking) {
    return (
      <main className="mx-auto max-w-2xl px-5 py-14 sm:px-8">
        <div className="rounded-3xl border border-emerald-500/30 bg-[#141416] p-8 text-center shadow-2xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-400">
            Booking Confirmed
          </p>
          <h1 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
            {confirmedBooking.movieTitle}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            {confirmedBooking.theatreName} · {confirmedBooking.screenName}
          </p>

          <div className="mt-6 rounded-2xl border border-white/10 bg-[#0a0a0b] p-5 text-left text-sm">
            <div className="flex justify-between py-1.5">
              <span className="text-zinc-400">Booking ID</span>
              <span className="font-mono font-bold text-white">{confirmedBooking.id}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-zinc-400">Date & Showtime</span>
              <span className="font-medium text-white">
                {confirmedBooking.date} · {confirmedBooking.time} ({confirmedBooking.format})
              </span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-zinc-400">Seats</span>
              <span className="font-semibold text-[#ef4444]">
                {confirmedBooking.seats.map((s) => s.id).join(', ')}
              </span>
            </div>
            <div className="mt-2 flex justify-between border-t border-white/10 pt-3 text-base font-bold">
              <span className="text-white">Total Paid</span>
              <span className="text-white">₹{confirmedBooking.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {currentUser && (
              <Link
                to="/profile"
                className="rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-black hover:opacity-90"
              >
                View in My Bookings
              </Link>
            )}
            <Link
              to="/"
              className="rounded-full border border-white/15 bg-[#0a0a0b] px-6 py-2.5 text-sm font-semibold text-white hover:border-white/30"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!show || !movie || !theatre || selectedSeats.length === 0) {
    return (
      <main className="mx-auto max-w-[1320px] px-5 py-20 text-center sm:px-8">
        <Ticket className="mx-auto h-10 w-10 text-zinc-600" />
        <h1 className="mt-3 text-2xl font-bold text-white">No seats selected</h1>
        <p className="mt-2 text-sm text-zinc-400">
          Select a movie, showtime, and at least one seat to proceed to checkout.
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

  const ticketSubtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const convenienceFee = selectedSeats.length * CONVENIENCE_FEE_PER_TICKET;
  const tax = Math.round(convenienceFee * GST_RATE * 100) / 100;
  const finalAmount = Math.round((ticketSubtotal + convenienceFee + tax) * 100) / 100;

  const handleConfirmPay = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setProcessing(true);
    await new Promise((r) => setTimeout(r, 700));

    const created = createBooking({
      showId: show.id,
      userId: currentUser?.id || 'guest',
      customerName: fullName.trim(),
      customerEmail: email.trim(),
      customerPhone: phone.trim(),
      movieId: movie.id,
      movieTitle: movie.title,
      theatreName: theatre.name,
      screenName: screen?.name || 'Screen 1',
      date: show.date,
      time: show.time,
      format: show.format,
      seats: selectedSeats.map((s) => ({
        id: s.id,
        category: s.category,
        price: s.price,
      })),
      ticketSubtotal,
      convenienceFee,
      tax,
      totalAmount: finalAmount,
    });

    setProcessing(false);
    setConfirmedBooking(created);
  };

  const handleCancel = () => {
    setSelectedSeats([]);
    navigate(`/movies/${movie.id}`);
  };

  return (
    <main className="mx-auto max-w-[1120px] px-5 pt-8 pb-20 sm:px-8">
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate(`/seats/${show.id}`)}
          className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#141416] px-4 py-1.5 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Seat Selection
        </button>

        <button
          type="button"
          onClick={handleCancel}
          className="text-xs font-medium text-zinc-400 hover:text-[#ef4444] cursor-pointer"
        >
          Cancel Booking
        </button>
      </div>

      <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
        Booking <span className="text-[#ef4444]">Checkout</span>
      </h1>

      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Contact Details & Payment Form */}
        <form
          onSubmit={handleConfirmPay}
          className="space-y-6 rounded-3xl border border-white/[0.08] bg-[#141416] p-6 lg:col-span-7"
        >
          <div>
            <h2 className="text-lg font-bold text-white">Contact Details</h2>
            <p className="mt-1 text-xs text-zinc-400">
              Your e-ticket and booking confirmation will be linked to these details.
            </p>
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-medium text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-400">
                Full Name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Patel"
                className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white placeholder-zinc-500 focus:border-white/30 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-zinc-400">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white placeholder-zinc-500 focus:border-white/30 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  maxLength={10}
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white placeholder-zinc-500 focus:border-white/30 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-white/[0.08] pt-5">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
                Frontend demo checkout (payment gateway ready)
              </span>
              <CreditCard className="h-4 w-4 text-zinc-500" />
            </div>

            <button
              type="submit"
              disabled={processing}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#ef4444] py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/25 transition-all hover:bg-[#dc2626] disabled:opacity-50 cursor-pointer"
            >
              {processing ? 'Confirming your seats...' : `Confirm and Pay · ₹${finalAmount.toFixed(2)}`}
            </button>
          </div>
        </form>

        {/* Right: Booking Summary */}
        <aside className="h-fit rounded-3xl border border-white/[0.08] bg-[#141416] p-6 lg:col-span-5">
          <div className="flex gap-4 border-b border-white/[0.08] pb-5">
            <div className="h-24 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0b]">
              {movie.posterImage ? (
                <img
                  src={movie.posterImage}
                  alt={movie.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-zinc-900 p-1 text-center text-[10px] font-bold text-white">
                  {movie.title}
                </div>
              )}
            </div>
            <div>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-black">
                {movie.rating}
              </span>
              <h2 className="mt-1.5 text-lg font-bold text-white">{movie.title}</h2>
              <p className="text-xs text-zinc-400">
                {movie.language} · {show.format}
              </p>
              <p className="mt-1 text-xs text-zinc-300">
                {theatre.name} · {screen?.name}
              </p>
              <p className="text-xs font-medium text-[#ef4444]">
                {show.date} · {show.time}
              </p>
            </div>
          </div>

          <div className="border-b border-white/[0.08] py-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Selected Seats ({selectedSeats.length})
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {selectedSeats.map((s) => (
                <span
                  key={s.id}
                  className="rounded-lg border border-white/10 bg-[#0a0a0b] px-2.5 py-1 text-xs text-zinc-200"
                >
                  <strong className="text-white">{s.id}</strong> · {s.category} (₹{s.price})
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2.5 pt-4 text-sm">
            <div className="flex justify-between text-zinc-300">
              <span>Tickets ({selectedSeats.length})</span>
              <span>₹{ticketSubtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>Convenience Fees</span>
              <span>₹{convenienceFee.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-zinc-400">
              <span>GST (18% on fee)</span>
              <span>₹{tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-3 text-base font-bold text-white">
              <span>Payable Amount</span>
              <span>₹{finalAmount.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
