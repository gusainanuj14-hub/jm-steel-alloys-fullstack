import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import path from 'path';
import { env } from './config/env';
import apiRoutes from './routes';
import { notFoundHandler, errorHandler } from './middleware/errorHandler';
import { globalLimiter } from './middleware/rateLimiter';
import { issueCsrfToken, verifyCsrfToken } from './middleware/csrf';
import { xssSanitize } from './middleware/xss';

const app: Application = express();

// ── Security headers ──
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// ── CORS ──
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

// ── Body parsing ──
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// ── Sanitization & security ──
app.use(mongoSanitize());
app.use(hpp());
app.use(xssSanitize);
app.use(issueCsrfToken);
app.use(verifyCsrfToken);

// ── Compression ──
app.use(compression());

// ── Logging ──
if (env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ── Rate limiting (global) ──
app.use('/api', globalLimiter);

// ── Static file serving for uploads ──
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// ── Health check (used by Docker/Nginx/uptime monitors) ──
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'OK',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ── API routes ──
app.use('/api', apiRoutes);

// ── Root ──
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'JM Metal & Alloys API is running',
    docs: '/api/health',
  });
});

// ── 404 + error handling ──
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
