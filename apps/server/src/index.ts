import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import prisma, { initDatabase } from './db';
import { createRateLimiter, getJwtSecret, securityHeaders } from './middleware/security';
import authRoutes, { ensureDefaultAdmin } from './routes/auth';
import { seedInitialData } from './seedDefault';
import contentRoutes from './routes/content';
import coursesRoutes from './routes/courses';
import mentorsRoutes from './routes/mentors';
import testimonialsRoutes from './routes/testimonials';
import settingsRoutes from './routes/settings';
import uploadRoutes from './routes/upload';
import leadsRoutes from './routes/leads';
import blogRoutes from './routes/blog';
import jobsRoutes from './routes/jobs';

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// Validate JWT secret early on startup in production
if (process.env.NODE_ENV === 'production') {
  getJwtSecret();
}

const app = express();
const port = Number(process.env.PORT || 5000);

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(securityHeaders);

const uploadsDir = path.resolve(
  process.env.UPLOADS_DIR || path.resolve(__dirname, '../public/uploads')
);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const allowedOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors((req, callback) => {
    const origin = req.headers.origin;
    const rawHost = (req.headers['x-forwarded-host'] || req.headers.host || '')
      .toString()
      .split(',')[0]
      .trim();

    let isSameHost = false;
    if (origin && rawHost) {
      try {
        isSameHost = new URL(origin).host === rawHost;
      } catch {
        isSameHost = false;
      }
    }

    if (
      !origin ||
      allowedOrigins.length === 0 ||
      isSameHost ||
      allowedOrigins.includes(origin)
    ) {
      callback(null, { origin: true, credentials: true });
    } else {
      callback(new Error('CORS policy blocked this origin'));
    }
  })
);

app.use(express.json({ limit: '2mb' }));

// Global API rate limit (generous for normal browsing, protective against floods)
const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 600,
});
app.use('/api', apiLimiter);

// Disable caching for dynamic API responses so admin edits reflect immediately
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
});

// Static uploads folder
app.use(
  '/uploads',
  express.static(uploadsDir, {
    maxAge: '7d',
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

// Liveness & Readiness Probes (Docker / Kubernetes)
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    message: 'IT Park API is running',
    uptime: Math.floor(process.uptime()),
  });
});

app.get('/api/ready', async (req: Request, res: Response) => {
  try {
    await prisma.$queryRawUnsafe('SELECT 1');
    res.json({ status: 'ready', db: 'connected' });
  } catch {
    res.status(503).json({ status: 'not_ready', db: 'disconnected' });
  }
});

// Routes
app.use('/api/admin', authRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/mentors', mentorsRoutes);
app.use('/api/testimonials', testimonialsRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/leads', leadsRoutes);
app.use('/api/blog', blogRoutes);
app.use('/api/jobs-portal', jobsRoutes);

// 404 handler for unknown API routes
app.use('/api', (req: Request, res: Response) => {
  res.status(404).json({ error: 'API endpoint topilmadi' });
});

// Global error handler — avoids leaking stack traces in production
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  const status = Number(err?.status || err?.statusCode || 500);
  const message =
    process.env.NODE_ENV === 'production' && status >= 500
      ? 'Serverda içki xatolik yuz berdi'
      : err?.message || 'Server xatoligi';
  res.status(status).json({ error: message });
});

if (process.env.NODE_ENV !== 'test') {
  initDatabase()
    .then(async () => {
      await ensureDefaultAdmin();
      await seedInitialData();
      const server = app.listen(port, () => {
        console.log(`Server is running on port ${port}`);
      });

      const shutdown = async (signal: string) => {
        console.log(`Received ${signal}, shutting down gracefully...`);
        server.close(async () => {
          await prisma.$disconnect();
          process.exit(0);
        });
      };

      process.on('SIGTERM', () => shutdown('SIGTERM'));
      process.on('SIGINT', () => shutdown('SIGINT'));
    })
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}

export default app;
