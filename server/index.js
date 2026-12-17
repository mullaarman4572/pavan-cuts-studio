import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { DIST_DIR, PORT, UPLOADS_DIR } from './config/env.js';
import { seedDatabase } from './database/seed.js';
import { fnGetSystemConfigNumber } from './database/functions.js';
import publicRoutes from './routes/publicRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

seedDatabase();

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

// Serve uploaded media cleanly with range support and DB-configured cache control
app.use('/uploads', (req, res, next) => {
  const cacheSeconds = fnGetSystemConfigNumber('uploads_cache_seconds', 3600);
  res.setHeader('Cache-Control', `public, max-age=${cacheSeconds}`);
  next();
});
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    acceptRanges: true,
  })
);

// Modular API Routes
app.use('/api', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(400).json({ error: err.message || 'Server error' });
});

// Production SPA fallback
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Pavan Cuts Studio API running on http://localhost:${PORT}`);
});
