import { Router } from 'express';
import {
  getTrending,
  getPopular,
  getNowPlaying,
  getUpcoming,
  getTopRated,
  discover,
  search,
  getById,
  getCredits,
  getVideos,
  getSimilar,
  getRecommendations,
} from '../controllers/movieController.js';

const router = Router();

router.get('/trending', getTrending);
router.get('/popular', getPopular);
router.get('/now-playing', getNowPlaying);
router.get('/upcoming', getUpcoming);
router.get('/top-rated', getTopRated);
router.get('/discover', discover);
router.get('/search', search);

router.get('/:id', getById);
router.get('/:id/credits', getCredits);
router.get('/:id/videos', getVideos);
router.get('/:id/similar', getSimilar);
router.get('/:id/recommendations', getRecommendations);

export default router;
