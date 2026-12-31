import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { validateBackendEnv } from './config/env.js';
import movieRoutes from './routes/movieRoutes.js';
import { getCacheStats } from './config/cache.js';
import { checkTmdbHealth } from './services/tmdbService.js';

dotenv.config();

const env = validateBackendEnv();
const app = express();
const PORT = env.port;
const FRONTEND_URL = env.frontendUrl;

app.use(helmet());
app.use(
  cors({
    origin: [FRONTEND_URL, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  })
);
app.use(express.json());

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});

app.use('/api', apiLimiter);

app.get('/api/health', async (_req, res) => {
  const tmdb = await checkTmdbHealth();
  res.json({
    ok: true,
    status: 'ok',
    service: 'seatsphere-backend',
    uptimeSeconds: Math.floor(process.uptime()),
    database: {
      status: 'not_configured',
      note: 'Pending Phase B (PostgreSQL + Prisma)',
    },
    tmdbConfigured: tmdb.configured,
    tmdb,
    cache: getCacheStats(),
  });
});

app.use('/api/movies', movieRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal server error.',
  });
});

app.listen(PORT, () => {
  console.log(`SeatSphere backend listening on http://localhost:${PORT}`);
});
