import './config/env.js';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { logEnvStatus } from './config/env.js';
import { seedDatabase } from './db/seed.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import wishlistRoutes from './routes/wishlist.js';
import orderRoutes from './routes/orders.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Auto-initialize schema & seed 700 products across 33 categories on first boot
seedDatabase(false);

const app = express();
const PORT = Number(process.env.PORT || 5000);

const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5000',
  'http://127.0.0.1:5000',
  'https://devkalash.vercel.app',
];

const envOrigins = [process.env.CLIENT_URL, process.env.ALLOWED_ORIGINS]
  .filter(Boolean)
  .flatMap((val) => String(val).split(','))
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins = new Set([...DEFAULT_ORIGINS, ...envOrigins]);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.has(normalized)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

const publicImagesDir = path.resolve(__dirname, '../public/images');
const rootPublicImagesDir = path.resolve(__dirname, '../../public/images');
app.use('/images', express.static(publicImagesDir, { maxAge: '5m' }));
if (fs.existsSync(rootPublicImagesDir)) {
  app.use('/images', express.static(rootPublicImagesDir, { maxAge: '5m' }));
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', brand: 'DevKalash', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api', orderRoutes);
app.use('/api/admin', adminRoutes);

// Serve production Vite build when present
const clientDistDir = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistDir)) {
  app.use(express.static(clientDistDir));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

// Global JSON error handler (prevents raw HTML 500 responses on CORS or runtime errors)
app.use((err: Error & { status?: number; type?: string }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[DevKalash Error]', err);
  if (err.message && err.message.includes('not allowed by CORS')) {
    res.status(403).json({ error: err.message });
    return;
  }
  if (err.type === 'entity.parse.failed') {
    res.status(400).json({ error: 'Invalid JSON request body.' });
    return;
  }
  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
  res.status(status).json({ error: err.message || 'Internal server error.' });
});

app.listen(PORT, () => {
  logEnvStatus();
  console.log(`DevKalash API server running at http://localhost:${PORT}`);
});
