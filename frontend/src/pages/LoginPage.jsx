import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeClosed, WarningCircle, ArrowLeft, Refresh } from 'iconoir-react';
import SeatSphereLogo from '../components/SeatSphereLogo';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, verifyOtp, resendOtp } = useAuth();

  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (otpStep) {
      if (!/^\d{6}$/.test(otp.trim())) {
        setError('Please enter the 6-digit OTP sent to your email.');
        return;
      }
      setLoading(true);
      const res = await verifyOtp({ email, otp: otp.trim() });
      setLoading(false);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      if (res.user?.role === 'admin' && redirectTo === '/') {
        navigate('/admin', { replace: true });
      } else {
        navigate(redirectTo, { replace: true });
      }
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    const res = await login({ email, password, rememberMe });
    setLoading(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    if (res.requiresOtp) {
      setOtpStep(true);
      return;
    }

    if (res.user?.role === 'admin' && redirectTo === '/') {
      navigate('/admin', { replace: true });
    } else {
      navigate(redirectTo, { replace: true });
    }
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
              Welcome <span className="text-[#ef4444]">Back</span>
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Sign in to book seats and manage your tickets.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              <WarningCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {otpStep ? (
              <div>
                <label htmlFor="login-otp" className="block text-xs font-medium text-zinc-400">
                  6-Digit Email OTP (sent to {email})
                </label>
                <input
                  id="login-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-center font-mono text-lg font-bold tracking-[0.35em] text-white focus:border-[#ef4444] focus:outline-none"
                />
                <div className="mt-3 flex items-center justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => setOtpStep(false)}
                    className="text-zinc-400 hover:text-white cursor-pointer"
                  >
                    Change email
                  </button>
                  <button
                    type="button"
                    onClick={() => resendOtp({ email })}
                    className="font-semibold text-[#ef4444] hover:text-rose-400 cursor-pointer"
                  >
                    Resend OTP
                  </button>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ef4444] text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/20 transition-all hover:bg-[#dc2626] disabled:opacity-50 cursor-pointer"
                >
                  {loading && <Refresh className="h-4 w-4 animate-spin" />}
                  {loading ? 'Verifying...' : 'Verify OTP & Sign In'}
                </button>
              </div>
            ) : (
              <>
                <div>
              <label htmlFor="login-email" className="block text-xs font-medium text-zinc-400">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white placeholder-zinc-500 transition-colors focus:border-[#ef4444]/60 focus:outline-none"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="login-password" className="block text-xs font-medium text-zinc-400">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-[#ef4444] hover:underline"
                >
                  Forgot Password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] pr-11 pl-4 text-sm text-white placeholder-zinc-500 transition-colors focus:border-[#ef4444]/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeClosed className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-white/20 bg-[#0a0a0b] accent-[#ef4444]"
                />
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ef4444] text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/20 transition-all hover:bg-[#dc2626] disabled:opacity-50 cursor-pointer"
            >
              {loading && <Refresh className="h-4 w-4 animate-spin" />}
              {loading ? 'Sending OTP...' : 'Login'}
            </button>
              </>
            )}
          </form>

          {/* Divider & Google Placeholder */}
          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[11px] uppercase tracking-wider text-zinc-500">or</span>
            <span className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <button
            type="button"
            onClick={() =>
              setError('Google OAuth will be available once backend authentication is connected.')
            }
            className="flex h-11 w-full items-center justify-center gap-2.5 rounded-full border border-white/10 bg-[#0a0a0b] text-sm font-medium text-zinc-200 transition-colors hover:border-white/25 hover:text-white cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.9 1.5l2.7-2.6C16.9 3.3 14.7 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12s4.3 9.6 9.6 9.6c5.5 0 9.2-3.9 9.2-9.4 0-.6-.1-1.1-.2-1.6H12z"
              />
            </svg>
            Continue with Google
          </button>

          {/* Demo Account Quick-Fill */}
          <div className="mt-5 rounded-2xl border border-white/[0.06] bg-[#0a0a0b] p-3 text-center">
            <p className="text-[11px] text-zinc-500">Demo quick-fill (frontend preview)</p>
            <div className="mt-2 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('user@seatsphere.com');
                  setPassword('User@123');
                  setError('');
                }}
                className="rounded-full border border-white/10 px-3 py-1 text-[11px] font-medium text-zinc-300 hover:border-white/25 hover:text-white cursor-pointer"
              >
                User Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@seatsphere.com');
                  setPassword('Admin@123');
                  setError('');
                }}
                className="rounded-full border border-[#ef4444]/30 px-3 py-1 text-[11px] font-medium text-[#ef4444] hover:bg-[#ef4444]/10 cursor-pointer"
              >
                Admin Account
              </button>
            </div>
          </div>

          <p className="mt-6 text-center text-xs text-zinc-400">
            Don&apos;t have an account?{' '}
            <Link to="/signup" className="font-semibold text-white hover:text-[#ef4444]">
              Sign Up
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
