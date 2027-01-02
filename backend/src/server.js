import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { validateBackendEnv } from './config/env.js';
import { initSocket } from './config/socket.js';
import { connectDB, disconnectDB, getDatabaseHealth } from '../database/connectDB.js';
import { sanitizeRequestBody } from './middleware/authMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import theatreRoutes from './routes/theatreRoutes.js';
import movieRoutes from './routes/movieRoutes.js';
import { getCacheStats } from './config/cache.js';
import { checkTmdbHealth } from './services/tmdbService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const env = validateBackendEnv();
const app = express();
const PORT = env.port;
const isProduction = process.env.NODE_ENV === 'production';

const configuredOrigins = (env.frontendUrl || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const allowedOrigins = isProduction
  ? configuredOrigins
  : [
      ...new Set([
        ...configuredOrigins,
        'http://localhost:5137',
        'http://127.0.0.1:5137',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:5174',
      ]),
    ];

app.disable('x-powered-by');
app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      const err = new Error('CORS policy: origin not allowed.');
      err.statusCode = 403;
      return callback(err);
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  })
);
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(sanitizeRequestBody);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again shortly.' },
});

app.use('/api', apiLimiter);

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'seatsphere-backend',
    status: 'running',
    health: '/api/health',
    endpoints: {
      health: '/api/health',
      movies: '/api/movies',
      auth: '/api/auth',
      bookings: '/api/bookings',
    },
  });
});

app.get('/api', (_req, res) => {
  res.json({
    ok: true,
    service: 'seatsphere-backend',
    endpoints: ['/api/health', '/api/movies/*', '/api/auth/*', '/api/bookings/*'],
  });
});

app.get('/api/health', async (_req, res) => {
  const tmdb = await checkTmdbHealth();
  const dbHealth = getDatabaseHealth();
  const database = isProduction && dbHealth.error
    ? { ...dbHealth, error: 'Database unavailable.' }
    : dbHealth;
  res.json({
    ok: true,
    status: 'ok',
    service: 'seatsphere-backend',
    uptimeSeconds: Math.floor(process.uptime()),
    database,
    tmdbConfigured: tmdb.configured,
    tmdb,
    cache: getCacheStats(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/theatres', theatreRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/movies', movieRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  const status = err.statusCode || 500;
  const message =
    isProduction && status >= 500
      ? 'Internal server error.'
      : err.message || 'Internal server error.';
  res.status(status).json({ error: message });
});

async function startServer() {
  await connectDB();

  const httpServer = http.createServer(app);
  initSocket(httpServer, allowedOrigins);

  httpServer.listen(PORT, () => {
    console.log(`SeatSphere backend + Socket.IO listening on http://localhost:${PORT}`);
  });

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.on(signal, async () => {
      await disconnectDB();
      httpServer.close(() => process.exit(0));
    });
  }
}

startServer();
