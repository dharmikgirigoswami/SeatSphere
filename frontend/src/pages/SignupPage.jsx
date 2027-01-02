import { useState, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeClosed, WarningCircle, ArrowLeft, CheckCircle, Refresh } from 'iconoir-react';
import SeatSphereLogo from '../components/SeatSphereLogo';
import { useAuth } from '../context/AuthContext';

export default function SignupPage() {
  const navigate = useNavigate();
  const { signup, verifyOtp } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }, [password]);

  const strengthLabel = ['Weak', 'Fair', 'Good', 'Strong'][Math.max(0, passwordStrength - 1)] || 'Too short';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !mobile.trim() || !password || !confirmPassword) {
      setError('All fields are required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!/^\d{10}$/.test(mobile.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (password.length < 8 || passwordStrength < 3) {
      setError('Password must be at least 8 characters with uppercase, number, or symbol.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!acceptedTerms) {
      setError('Please accept the Terms and Conditions to continue.');
      return;
    }

    setLoading(true);
    if (otpStep) {
      const otpRes = await verifyOtp({ email, otp: otp.trim() });
      setLoading(false);
      if (!otpRes.ok) {
        setError(otpRes.error);
        return;
      }
      setSuccess(true);
      setTimeout(() => navigate('/', { replace: true }), 800);
      return;
    }

    const res = await signup({ fullName, email, mobile, password, confirmPassword });
    setLoading(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    if (res.requiresOtp) {
      setOtpStep(true);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      navigate('/', { replace: true });
    }, 900);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0b] px-4 py-12">
      <div className="w-full max-w-[460px]">
        <div className="mb-8 flex justify-center">
          <SeatSphereLogo size="lg" />
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#141416] p-7 shadow-2xl shadow-black/70 sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-white">
              Create Your <span className="text-[#ef4444]">Account</span>
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Join SeatSphere for faster checkout and instant e-tickets.
            </p>
          </div>

          {error && (
            <div className="mt-5 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-300">
              <WarningCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-300">
              <CheckCircle className="h-4 w-4 shrink-0" />
              <span>Account created! Redirecting to SeatSphere...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {otpStep ? (
              <div>
                <label htmlFor="signup-otp" className="block text-xs font-medium text-zinc-400">
                  6-Digit Email OTP (sent to {email})
                </label>
                <input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-center font-mono text-lg font-bold tracking-[0.35em] text-white focus:border-[#ef4444] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={loading || success}
                  className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ef4444] text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/20 transition-all hover:bg-[#dc2626] disabled:opacity-50 cursor-pointer"
                >
                  {loading && <Refresh className="h-4 w-4 animate-spin" />}
                  {loading ? 'Verifying...' : 'Verify OTP & Activate Account'}
                </button>
              </div>
            ) : (
              <>
            <div>
              <label htmlFor="signup-name" className="block text-xs font-medium text-zinc-400">
                Full Name
              </label>
              <input
                id="signup-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Patel"
                className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444]/60 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="signup-email" className="block text-xs font-medium text-zinc-400">
                  Email Address
                </label>
                <input
                  id="signup-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444]/60 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="signup-mobile" className="block text-xs font-medium text-zinc-400">
                  Mobile Number
                </label>
                <input
                  id="signup-mobile"
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="9876543210"
                  className="mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] px-4 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444]/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-xs font-medium text-zinc-400">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 chars (A-Z, 0-9, symbol)"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] pr-11 pl-4 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444]/60 focus:outline-none"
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
              {password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <span
                        key={step}
                        className={`h-1 flex-1 rounded-full ${
                          passwordStrength >= step
                            ? passwordStrength >= 3
                              ? 'bg-emerald-400'
                              : 'bg-amber-400'
                            : 'bg-zinc-800'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-zinc-400">{strengthLabel}</span>
                </div>
              )}
            </div>

            <div>
              <label htmlFor="signup-confirm" className="block text-xs font-medium text-zinc-400">
                Confirm Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="signup-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] pr-11 pl-4 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444]/60 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((prev) => !prev)}
                  aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showConfirm ? <EyeClosed className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-2.5 pt-1 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-white/20 bg-[#0a0a0b] accent-[#ef4444]"
              />
              <span>
                I agree to the{' '}
                <span className="text-white underline">Terms and Conditions</span> and{' '}
                <span className="text-white underline">Privacy Policy</span>.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading || success}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ef4444] text-sm font-semibold text-white shadow-lg shadow-[#ef4444]/20 transition-all hover:bg-[#dc2626] disabled:opacity-50 cursor-pointer"
            >
              {loading && <Refresh className="h-4 w-4 animate-spin" />}
              {loading ? 'Sending OTP...' : 'Create Account'}
            </button>
              </>
            )}
          </form>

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
            Sign up with Google
          </button>

          <p className="mt-6 text-center text-xs text-zinc-400">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-white hover:text-[#ef4444]">
              Login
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
