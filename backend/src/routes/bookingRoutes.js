import { Router } from 'express';
import {
  getSeatAvailability,
  lockSeats,
  releaseSeats,
  createBooking,
  getMyBookings,
} from '../controllers/bookingController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/shows/:showId/seats', getSeatAvailability);
router.post('/shows/:showId/lock', requireAuth, lockSeats);
router.post('/shows/:showId/release', requireAuth, releaseSeats);
router.post('/', requireAuth, createBooking);
router.get('/my', requireAuth, getMyBookings);

export default router;
