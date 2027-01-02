import { Router } from 'express';
import {
  getCities,
  listTheatres,
  getTheatreById,
  getScreensByTheatre,
  getShowLayoutAndAvailability,
  createTheatre,
  createScreen,
  createShowtime,
} from '../controllers/theatreController.js';
import { requireAuth, requireRole } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/cities', getCities);
router.get('/', listTheatres);
router.get('/shows/:showId/layout', getShowLayoutAndAvailability);
router.get('/:id/screens', getScreensByTheatre);
router.get('/:id', getTheatreById);

// Admin-only theatre & screen configuration endpoints
router.post('/', requireAuth, requireRole('admin'), createTheatre);
router.post('/:theatreId/screens', requireAuth, requireRole('admin'), createScreen);
router.post('/shows', requireAuth, requireRole('admin'), createShowtime);

export default router;
