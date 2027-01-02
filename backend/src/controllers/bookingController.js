import crypto from 'crypto';
import mongoose from 'mongoose';
import { Booking, Show, SeatLock } from '../models/index.js';
import { connectDB } from '../../database/connectDB.js';
import { emitSeatUpdate } from '../config/socket.js';

async function ensureDb() {
  if (mongoose.connection.readyState === 1) return;
  const res = await connectDB();
  if (!res.connected) {
    const err = new Error(res.reason || 'Database is not connected.');
    err.statusCode = 503;
    throw err;
  }
}

export function isPaymentGatewayConfigured() {
  const razorpay = Boolean((process.env.RAZORPAY_KEY_ID || '').trim() && (process.env.RAZORPAY_KEY_SECRET || '').trim());
  const stripe = Boolean((process.env.STRIPE_SECRET_KEY || '').trim());
  return razorpay || stripe;
}

export async function getSeatAvailability(req, res, next) {
  try {
    await ensureDb();
    const { showId } = req.params;
    if (!mongoose.isValidObjectId(showId)) {
      return res.status(400).json({ error: 'Invalid show ID.' });
    }
    const show = await Show.findById(showId).select('bookedSeatCodes lockedSeats status');
    if (!show) {
      return res.status(404).json({ error: 'Show not found.' });
    }
    const now = new Date();
    const activeLocks = (show.lockedSeats || [])
      .filter((l) => l.expiresAt > now)
      .map((l) => l.seatCode);

    res.json({
      ok: true,
      bookedSeats: show.bookedSeatCodes || [],
      lockedSeats: activeLocks,
      status: show.status,
      paymentGatewayConfigured: isPaymentGatewayConfigured(),
    });
  } catch (err) {
    next(err);
  }
}

export async function lockSeats(req, res, next) {
  try {
    await ensureDb();
    const { showId } = req.params;
    const seatCodes = Array.isArray(req.body.seatCodes) ? req.body.seatCodes : [];

    if (!mongoose.isValidObjectId(showId)) {
      return res.status(400).json({ error: 'Invalid show ID.' });
    }
    if (!seatCodes.length || seatCodes.length > 10) {
      return res.status(400).json({ error: 'Select between 1 and 10 seats.' });
    }

    const updated = await Show.reserveSeatsAtomically(showId, seatCodes, req.user._id);
    if (!updated) {
      return res.status(409).json({
        error: 'One or more selected seats are already booked or locked by another user.',
      });
    }

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    await Promise.all(
      seatCodes.map((seatCode) =>
        SeatLock.findOneAndUpdate(
          { show: showId, seatCode: String(seatCode).trim().toUpperCase() },
          { lockedBy: req.user._id, expiresAt },
          { upsert: true, new: true }
        ).catch(() => null)
      )
    );

    const activeLocks = (updated.lockedSeats || [])
      .filter((l) => l.expiresAt > new Date())
      .map((l) => l.seatCode);

    emitSeatUpdate(showId, {
      bookedSeats: updated.bookedSeatCodes || [],
      lockedSeats: activeLocks,
    });

    res.json({
      ok: true,
      lockedUntil: expiresAt.toISOString(),
      seatCodes,
    });
  } catch (err) {
    next(err);
  }
}

export async function releaseSeats(req, res, next) {
  try {
    await ensureDb();
    const { showId } = req.params;
    const seatCodes = Array.isArray(req.body.seatCodes) ? req.body.seatCodes : [];
    if (!mongoose.isValidObjectId(showId)) {
      return res.status(400).json({ error: 'Invalid show ID.' });
    }
    const updated = await Show.releaseSeatLocks(showId, seatCodes, req.user._id);
    await SeatLock.deleteMany({
      show: showId,
      seatCode: { $in: seatCodes.map((s) => String(s).trim().toUpperCase()) },
      lockedBy: req.user._id,
    });
    const activeLocks = (updated?.lockedSeats || [])
      .filter((l) => l.expiresAt > new Date())
      .map((l) => l.seatCode);
    emitSeatUpdate(showId, {
      bookedSeats: updated?.bookedSeatCodes || [],
      lockedSeats: activeLocks,
    });
    res.json({ ok: true, released: seatCodes });
  } catch (err) {
    next(err);
  }
}

export async function createBooking(req, res, next) {
  try {
    await ensureDb();
    if (!isPaymentGatewayConfigured()) {
      return res.status(503).json({
        error:
          'Payment gateway is not configured. Configure Razorpay or Stripe credentials in backend/.env to complete paid bookings.',
        paymentGatewayConfigured: false,
      });
    }

    const { showId, seats, paymentConfirmation } = req.body;
    if (!mongoose.isValidObjectId(showId) || !Array.isArray(seats) || !seats.length) {
      return res.status(400).json({ error: 'Valid showId and seats are required.' });
    }
    if (!paymentConfirmation?.paymentId) {
      return res.status(402).json({ error: 'Verified payment gateway confirmation is required.' });
    }

    const seatCodes = seats.map((s) => String(s.seatCode || s.id || '').trim().toUpperCase()).filter(Boolean);
    const confirmedShow = await Show.confirmSeatsAtomically(showId, seatCodes, req.user._id);
    if (!confirmedShow) {
      return res.status(409).json({
        error: 'Selected seats are no longer available.',
      });
    }

    const subtotal = seats.reduce((sum, s) => sum + Number(s.price || 0), 0);
    const convenienceFee = seats.length * 30;
    const taxAmount = Math.round(convenienceFee * 0.18 * 100) / 100;
    const totalAmount = Math.round((subtotal + convenienceFee + taxAmount) * 100) / 100;

    const booking = await Booking.create({
      bookingCode: `SS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      user: req.user._id,
      show: confirmedShow._id,
      movie: confirmedShow.movie,
      theatre: confirmedShow.theatre,
      screen: confirmedShow.screen,
      seats: seats.map((s) => ({
        seatCode: String(s.seatCode || s.id).trim().toUpperCase(),
        category: s.category || 'Regular',
        price: Number(s.price || 0),
      })),
      seatCodes,
      subtotal,
      convenienceFee,
      taxAmount,
      totalAmount,
      status: 'Confirmed',
    });

    await SeatLock.deleteMany({
      show: showId,
      seatCode: { $in: seatCodes },
    });

    emitSeatUpdate(showId, {
      bookedSeats: confirmedShow.bookedSeatCodes || [],
      lockedSeats: (confirmedShow.lockedSeats || [])
        .filter((l) => l.expiresAt > new Date())
        .map((l) => l.seatCode),
    });

    res.status(201).json({ ok: true, booking });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Duplicate seat booking detected.' });
    }
    next(err);
  }
}

export async function getMyBookings(req, res, next) {
  try {
    await ensureDb();
    const bookings = await Booking.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate('movie', 'title posterUrl')
      .populate('theatre', 'name city')
      .populate('screen', 'name');
    res.json({ ok: true, bookings });
  } catch (err) {
    next(err);
  }
}
