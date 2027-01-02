import { useState } from 'react';
import { Link } from 'react-router-dom';
import { WarningCircle, ArrowLeft, InfoCircle, Refresh } from 'iconoir-react';
import SeatSphereLogo from '../components/SeatSphereLogo';
import { useAuth } from '../context/AuthContext';

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMessage('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    const res = await requestPasswordReset(email);
    setLoading(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setStatusMessage(res.message);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0b] px-4 py-12">
      <div className="w-full max-w-[440px]">
        <div className="mb-8 flex justify-center">
          <SeatSphereLogo size="lg" />
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#141416] p-7 shadow-2xl shadow-black/70 sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Forgot <span className="text-[#ef4444]">Password</span>
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Enter the email address associated with your account to prepare a password reset request.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              <WarningCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {statusMessage && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-sky-500/30 bg-sky-500/10 px-3.5 py-3 text-xs font-medium text-sky-200">
              <InfoCircle className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <span>{statusMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="reset-email" className="block text-xs font-medium text-zinc-400">
                Email address
              </label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444]/60 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ef4444] text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/20 transition-all hover:bg-[#dc2626] disabled:opacity-50 cursor-pointer"
            >
              {loading && <Refresh className="h-4 w-4 animate-spin" />}
              {loading ? 'Preparing...' : 'Send Reset Link'}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-zinc-400">
            Remembered your password?{' '}
            <Link to="/login" className="font-semibold text-white hover:text-[#ef4444]">
              Back to Login
            </Link>
          </p>
        </div>

        <div className="mt-6 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
