import crypto from 'crypto';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { connectDB } from '../../database/connectDB.js';
import { signAuthToken } from '../middleware/authMiddleware.js';
import { sendOtpEmail } from '../services/emailService.js';

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const OTP_COOLDOWN_MS = 60 * 1000; // 60 seconds
const MAX_OTP_ATTEMPTS = 5;
const COOKIE_NAME = 'seatsphere_token';

async function ensureDbConnected() {
  if (mongoose.connection.readyState === 1) return;
  const result = await connectDB();
  if (!result.connected) {
    const err = new Error(
      result.reason || 'Database is not connected. Please try again shortly.'
    );
    err.statusCode = 503;
    throw err;
  }
}

function getOtpHmacSecret() {
  const secret = (process.env.JWT_SECRET || '').trim();
  if (!secret) {
    const err = new Error('Server security secret is not configured.');
    err.statusCode = 503;
    throw err;
  }
  return secret;
}

function generateSixDigitOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashOtp(email, otp) {
  return crypto
    .createHmac('sha256', getOtpHmacSecret())
    .update(`${email.toLowerCase().trim()}:${String(otp).trim()}`)
    .digest('hex');
}

function verifyOtpHash(email, otp, storedHash) {
  if (!storedHash) return false;
  const candidate = Buffer.from(hashOtp(email, otp), 'hex');
  const expected = Buffer.from(storedHash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePasswordStrength(password) {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (!/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
    return 'Password must include uppercase, lowercase, and a number.';
  }
  return null;
}

function setAuthCookie(res, token) {
  const isProduction = process.env.NODE_ENV === 'production';
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

async function issueAndSendOtp(user, purpose) {
  const now = new Date();
  if (user.otpLastSentAt && now.getTime() - user.otpLastSentAt.getTime() < OTP_COOLDOWN_MS) {
    const waitSeconds = Math.ceil(
      (OTP_COOLDOWN_MS - (now.getTime() - user.otpLastSentAt.getTime())) / 1000
    );
    const err = new Error(`Please wait ${waitSeconds}s before requesting a new OTP.`);
    err.statusCode = 429;
    err.retryAfterSeconds = waitSeconds;
    throw err;
  }

  const otp = generateSixDigitOtp();
  user.otpHash = hashOtp(user.email, otp);
  user.otpExpiresAt = new Date(now.getTime() + OTP_EXPIRY_MS);
  user.otpAttempts = 0;
  user.otpLastSentAt = now;
  user.otpPurpose = purpose;
  await user.save();

  await sendOtpEmail({
    to: user.email,
    fullName: user.fullName,
    otp,
    purpose,
    expiresMinutes: 5,
  });

  return {
    requiresOtp: true,
    email: user.email,
    purpose,
    expiresInSeconds: Math.floor(OTP_EXPIRY_MS / 1000),
    cooldownSeconds: Math.floor(OTP_COOLDOWN_MS / 1000),
  };
}

export async function register(req, res, next) {
  try {
    await ensureDbConnected();
    const fullName = String(req.body.fullName || '').trim();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || '');
    const confirmPassword = String(req.body.confirmPassword ?? password);

    if (fullName.length < 2 || fullName.length > 80) {
      return res.status(400).json({ error: 'Full name must be between 2 and 80 characters.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const passwordError = validatePasswordStrength(password);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    let user = await User.findOne({ email }).select('+otpLastSentAt');
    if (user && user.isEmailVerified) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    if (!user) {
      user = new User({
        fullName,
        email,
        passwordHash: password,
        isEmailVerified: false,
      });
    } else {
      user.fullName = fullName;
      user.passwordHash = password;
    }

    const result = await issueAndSendOtp(user, 'signup');
    res.status(201).json({
      ...result,
      message: 'Verification code sent to your email address.',
    });
  } catch (err) {
    next(err);
  }
}

export async function login(req, res, next) {
  try {
    await ensureDbConnected();
    const email = normalizeEmail(req.body.email);
    const password = String(req.body.password || '');

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash +otpLastSentAt');
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }

    const passwordMatches = await user.comparePassword(password);
    if (!passwordMatches) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }

    const result = await issueAndSendOtp(user, user.isEmailVerified ? 'login' : 'signup');
    res.json({
      ...result,
      message: 'A 6-digit verification code has been sent to your email.',
    });
  } catch (err) {
    next(err);
  }
}

export async function verifyOtp(req, res, next) {
  try {
    await ensureDbConnected();
    const email = normalizeEmail(req.body.email);
    const otp = String(req.body.otp || '').trim();

    if (!isValidEmail(email) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ error: 'Valid email and 6-digit OTP are required.' });
    }

    const user = await User.findOne({ email }).select('+otpHash +otpExpiresAt +otpAttempts +otpPurpose');
    if (!user || !user.isActive || !user.otpHash || !user.otpExpiresAt) {
      return res.status(400).json({ error: 'No active OTP found. Please request a new code.' });
    }

    if (user.otpExpiresAt.getTime() <= Date.now()) {
      user.otpHash = null;
      user.otpExpiresAt = null;
      user.otpAttempts = 0;
      user.otpPurpose = null;
      await user.save();
      return res.status(400).json({ error: 'OTP has expired. Please request a new code.' });
    }

    if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
      user.otpHash = null;
      user.otpExpiresAt = null;
      user.otpPurpose = null;
      await user.save();
      return res.status(429).json({
        error: 'Too many incorrect OTP attempts. Please request a new verification code.',
      });
    }

    const isValid = verifyOtpHash(email, otp, user.otpHash);
    if (!isValid) {
      user.otpAttempts += 1;
      if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
        user.otpHash = null;
        user.otpExpiresAt = null;
        user.otpPurpose = null;
      }
      await user.save();
      const remaining = Math.max(0, MAX_OTP_ATTEMPTS - user.otpAttempts);
      return res.status(401).json({
        error:
          remaining > 0
            ? `Invalid OTP. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`
            : 'Too many incorrect OTP attempts. Please request a new verification code.',
      });
    }

    // Consume OTP (single-use), activate account if needed, and issue JWT cookie
    user.isEmailVerified = true;
    if (!user.emailVerifiedAt) {
      user.emailVerifiedAt = new Date();
    }
    user.lastLoginAt = new Date();
    user.otpHash = null;
    user.otpExpiresAt = null;
    user.otpAttempts = 0;
    user.otpPurpose = null;
    await user.save();

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    res.json({
      ok: true,
      user: user.toJSON(),
      message: 'Authentication successful.',
    });
  } catch (err) {
    next(err);
  }
}

export async function resendOtp(req, res, next) {
  try {
    await ensureDbConnected();
    const email = normalizeEmail(req.body.email);
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const user = await User.findOne({ email }).select('+otpLastSentAt +otpPurpose');
    if (!user || !user.isActive) {
      return res.status(404).json({ error: 'No pending account found for this email.' });
    }

    const result = await issueAndSendOtp(user, user.otpPurpose || (user.isEmailVerified ? 'login' : 'signup'));
    res.json({
      ...result,
      message: 'A new 6-digit verification code has been sent.',
    });
  } catch (err) {
    next(err);
  }
}

export function logout(_req, res) {
  const isProduction = process.env.NODE_ENV === 'production';
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'lax',
    path: '/',
  });
  res.json({ ok: true, message: 'Signed out successfully.' });
}

export function getMe(req, res) {
  res.json({ ok: true, user: req.user.toJSON() });
}
