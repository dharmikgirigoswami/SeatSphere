import mongoose from 'mongoose';
import { Theatre, Screen, Show, SeatLock } from '../models/index.js';
import { connectDB } from '../../database/connectDB.js';

async function ensureDb() {
  if (mongoose.connection.readyState === 1) return;
  const res = await connectDB();
  if (!res.connected) {
    const err = new Error(res.reason || 'Database is not connected.');
    err.statusCode = 503;
    throw err;
  }
}

export async function getCities(_req, res, next) {
  try {
    await ensureDb();
    const cities = await Theatre.distinct('city', { isActive: true });
    res.json({
      ok: true,
      source: 'database',
      cities: cities.sort(),
    });
  } catch (err) {
    next(err);
  }
}

export async function listTheatres(req, res, next) {
  try {
    await ensureDb();
    const filter = { isActive: true };
    if (req.query.city) {
      filter.city = String(req.query.city).trim();
    }
    const theatres = await Theatre.find(filter).sort({ city: 1, name: 1 });
    res.json({
      ok: true,
      source: 'database',
      theatres,
    });
  } catch (err) {
    next(err);
  }
}

export async function getTheatreById(req, res, next) {
  try {
    await ensureDb();
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid theatre ID.' });
    }
    const theatre = await Theatre.findById(id);
    if (!theatre) {
      return res.status(404).json({ error: 'Theatre not found.' });
    }
    const screens = await Screen.find({ theatre: theatre._id, isActive: true }).sort({ name: 1 });
    res.json({ ok: true, theatre, screens });
  } catch (err) {
    next(err);
  }
}

export async function getScreensByTheatre(req, res, next) {
  try {
    await ensureDb();
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid theatre ID.' });
    }
    const screens = await Screen.find({ theatre: id, isActive: true }).sort({ name: 1 });
    res.json({ ok: true, screens });
  } catch (err) {
    next(err);
  }
}

export async function getShowLayoutAndAvailability(req, res, next) {
  try {
    await ensureDb();
    const { showId } = req.params;
    if (!mongoose.isValidObjectId(showId)) {
      return res.status(400).json({ error: 'Invalid show ID.' });
    }

    const show = await Show.findById(showId)
      .populate('movie', 'title posterUrl rating durationMinutes')
      .populate('theatre', 'name city address amenities')
      .populate('screen');

    if (!show) {
      return res.status(404).json({ error: 'Show not found.' });
    }

    const now = new Date();
    const activeLocks = await SeatLock.find({
      show: show._id,
      expiresAt: { $gt: now },
    }).select('seatCode lockedBy expiresAt');

    res.json({
      ok: true,
      source: 'database',
      show: {
        id: show._id,
        showDate: show.showDate,
        startTime: show.startTime,
        format: show.format,
        language: show.language,
        basePrice: show.basePrice,
        status: show.status,
      },
      movie: show.movie,
      theatre: show.theatre,
      screen: show.screen,
      bookedSeats: show.bookedSeatCodes || [],
      lockedSeats: activeLocks.map((l) => ({
        seatCode: l.seatCode,
        lockedBy: String(l.lockedBy),
        expiresAt: l.expiresAt,
      })),
    });
  } catch (err) {
    next(err);
  }
}

export async function createTheatre(req, res, next) {
  try {
    await ensureDb();
    const { name, city, address, location, amenities } = req.body;
    if (!name || !city || !address) {
      return res.status(400).json({ error: 'name, city, and address are required.' });
    }
    const theatre = await Theatre.create({
      name: String(name).trim(),
      city: String(city).trim(),
      address: String(address).trim(),
      location,
      amenities: Array.isArray(amenities) ? amenities : [],
    });
    res.status(201).json({ ok: true, theatre });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Theatre already exists in this city.' });
    }
    next(err);
  }
}

export async function createScreen(req, res, next) {
  try {
    await ensureDb();
    const { theatreId } = req.params;
    if (!mongoose.isValidObjectId(theatreId)) {
      return res.status(400).json({ error: 'Invalid theatre ID.' });
    }
    const {
      name,
      screenType,
      supportedFormats,
      screenPosition,
      maxSeatsPerBooking,
      rowConfigs,
      totalRows,
      totalCols,
      totalSeats,
    } = req.body;

    const screen = await Screen.create({
      theatre: theatreId,
      name: String(name || '').trim(),
      screenType: String(screenType || 'Standard').trim(),
      supportedFormats: Array.isArray(supportedFormats) ? supportedFormats : ['2D'],
      screenPosition: screenPosition === 'top' ? 'top' : 'bottom',
      maxSeatsPerBooking: Number(maxSeatsPerBooking) || 8,
      rowConfigs: Array.isArray(rowConfigs) ? rowConfigs : [],
      totalRows: Number(totalRows) || (Array.isArray(rowConfigs) ? rowConfigs.length : 10),
      totalCols: Number(totalCols) || 14,
      totalSeats: Number(totalSeats) || 140,
    });
    res.status(201).json({ ok: true, screen });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'Screen with this name already exists at this theatre.' });
    }
    next(err);
  }
}

export async function createShowtime(req, res, next) {
  try {
    await ensureDb();
    const { movie, theatre, screen, showDate, startTime, format, language, basePrice } = req.body;
    if (!movie || !theatre || !screen || !showDate || !startTime || !basePrice) {
      return res.status(400).json({
        error: 'movie, theatre, screen, showDate, startTime, and basePrice are required.',
      });
    }
    const show = await Show.create({
      movie,
      theatre,
      screen,
      showDate,
      startTime,
      format: format || '2D',
      language: language || 'English',
      basePrice: Number(basePrice),
    });
    res.status(201).json({ ok: true, show });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ error: 'A show is already scheduled on this screen at this time.' });
    }
    next(err);
  }
}
