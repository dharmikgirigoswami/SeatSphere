import { useEffect, useState } from 'react';
import { Xmark, Mail, Lock, User, ShieldCheck, ArrowLeft, Refresh, Eye, EyeClosed } from 'iconoir-react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    login,
    signup,
    verifyOtp,
    resendOtp,
  } = useAuth();

  const [mode, setMode] = useState(authModalMode);
  const [step, setStep] = useState('credentials'); // 'credentials' | 'otp'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState('');
  const [otpEmail, setOtpEmail] = useState('');
  const [expiresLeft, setExpiresLeft] = useState(300);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    if (authModalOpen) {
      setMode(authModalMode);
      setStep('credentials');
      setError('');
      setInfo('');
      setOtp('');
    }
  }, [authModalOpen, authModalMode]);

  useEffect(() => {
    if (!authModalOpen || step !== 'otp') return;
    const timer = setInterval(() => {
      setExpiresLeft((prev) => (prev > 0 ? prev - 1 : 0));
      setCooldownLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [authModalOpen, step]);

  if (!authModalOpen) return null;

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setStep('credentials');
    setError('');
    setInfo('');
  };

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'signup') {
      if (fullName.trim().length < 2) {
        setError('Please enter your full name.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    const res =
      mode === 'signup'
        ? await signup({ fullName, email, password, confirmPassword })
        : await login({ email, password });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Authentication failed.');
      return;
    }

    setOtpEmail(res.email || email.trim().toLowerCase());
    setExpiresLeft(res.expiresInSeconds || 300);
    setCooldownLeft(res.cooldownSeconds || 60);
    setOtp('');
    setInfo(res.message || 'Verification code sent to your email.');
    setStep('otp');
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!/^\d{6}$/.test(otp.trim())) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setSubmitting(true);
    const res = await verifyOtp({ email: otpEmail, otp: otp.trim() });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Invalid verification code.');
      return;
    }

    closeAuthModal();
  };

  const handleResend = async () => {
    if (cooldownLeft > 0 || submitting) return;
    setError('');
    setInfo('');
    setSubmitting(true);
    const res = await resendOtp({ email: otpEmail });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Could not resend OTP.');
      return;
    }

    setExpiresLeft(res.expiresInSeconds || 300);
    setCooldownLeft(res.cooldownSeconds || 60);
    setInfo('A new 6-digit verification code has been sent.');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-fade-up"
      onClick={closeAuthModal}
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/12 bg-[#141416] p-6 sm:p-7 shadow-2xl shadow-black/90"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close authentication modal"
          className="absolute top-4 right-4 rounded-full p-2 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <Xmark className="h-4 w-4" />
        </button>

        {/* Brand Header */}
        <div className="mb-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#ef4444]">
            SeatSphere Account
          </p>
          <h2 id="auth-modal-title" className="mt-1 text-2xl font-extrabold tracking-tight text-white">
            {step === 'otp'
              ? 'Verify your email'
              : mode === 'signup'
                ? 'Create your account'
                : 'Welcome back'}
          </h2>
          <p className="mt-1 text-xs text-zinc-400">
            {step === 'otp'
              ? `Enter the 6-digit code sent to ${otpEmail}`
              : mode === 'signup'
                ? 'Sign up and verify your email with a one-time code.'
                : 'Sign in with your password and email verification code.'}
          </p>
        </div>

        {/* Mode Switcher */}
        {step === 'credentials' && (
          <div className="mb-5 grid grid-cols-2 rounded-full border border-white/10 bg-[#0a0a0b] p-1">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-full py-2 text-xs font-semibold transition-all cursor-pointer ${
                mode === 'login' ? 'bg-[#262629] text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => switchMode('signup')}
              className={`rounded-full py-2 text-xs font-semibold transition-all cursor-pointer ${
                mode === 'signup' ? 'bg-[#262629] text-white shadow-sm' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-[#ef4444]/35 bg-[#ef4444]/10 px-3.5 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            {info}
          </div>
        )}

        {step === 'credentials' ? (
          <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
            {mode === 'signup' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">Full Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Aarav Patel"
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] pr-3.5 pl-10 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Email Address</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] pr-3.5 pl-10 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars (A-Z, a-z, 0-9)"
                  className="h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] pr-10 pl-10 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute top-1/2 right-3 -translate-y-1/2 text-zinc-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeClosed className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                  Confirm Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="h-11 w-full rounded-xl border border-white/10 bg-[#0a0a0b] pr-3.5 pl-10 text-sm text-white placeholder-zinc-500 focus:border-[#ef4444] focus:outline-none"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ef4444] text-sm font-semibold text-white transition-all hover:bg-rose-600 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Refresh className="h-4 w-4 animate-spin" />
                  <span>Sending OTP...</span>
                </>
              ) : mode === 'signup' ? (
                'Create Account & Send OTP'
              ) : (
                'Sign In & Send OTP'
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-medium text-zinc-300">6-Digit Verification Code</label>
                <span className={expiresLeft > 0 ? 'text-zinc-400' : 'text-[#ef4444]'}>
                  {expiresLeft > 0 ? `Expires in ${formatTimer(expiresLeft)}` : 'Code expired'}
                </span>
              </div>
              <div className="relative">
                <ShieldCheck className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#ef4444]" />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="h-12 w-full rounded-xl border border-white/15 bg-[#0a0a0b] pr-4 pl-10 text-center font-mono text-xl font-bold tracking-[0.4em] text-white placeholder-zinc-600 focus:border-[#ef4444] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || expiresLeft === 0}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#ef4444] text-sm font-semibold text-white transition-all hover:bg-rose-600 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? (
                <>
                  <Refresh className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                'Verify & Continue'
              )}
            </button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setStep('credentials');
                  setError('');
                  setInfo('');
                }}
                className="inline-flex items-center gap-1 text-zinc-400 hover:text-white cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Change email</span>
              </button>

              <button
                type="button"
                onClick={handleResend}
                disabled={cooldownLeft > 0 || submitting}
                className="font-semibold text-[#ef4444] hover:text-rose-400 disabled:text-zinc-500 cursor-pointer"
              >
                {cooldownLeft > 0 ? `Resend in ${cooldownLeft}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
