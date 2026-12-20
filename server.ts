import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const distDir = path.resolve(__dirname, 'dist');
const distIndexFile = path.resolve(distDir, 'index.html');
const IS_PROD =
  process.env.NODE_ENV === 'production' ||
  (process.env.NODE_ENV !== 'development' && fs.existsSync(distIndexFile));

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // Baseline security headers (no X-Frame-Options so embedded previews keep working)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Railway / platform health check endpoint
  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      ok: true,
      status: 'healthy',
      mode: IS_PROD ? 'production' : 'development',
    });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Hashed Vite assets can be cached aggressively; HTML should always revalidate
    app.use(
      '/assets',
      express.static(path.resolve(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      }),
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '1h',
      }),
    );

    // SPA fallback for client-side routes (/services/:slug, /admin, /enquiry, etc.)
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      if (fs.existsSync(distIndexFile)) {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(distIndexFile);
      } else {
        res.status(503).send('Production build not found. Run npm run build first.');
      }
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(
      `CompanyDocx server listening on http://0.0.0.0:${PORT} (${IS_PROD ? 'production' : 'development'})`,
    );
  });

  const shutdown = () => {
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGTERM', () => {
    console.log('Received SIGTERM. Closing server gracefully...');
    shutdown();
  });
  process.on('SIGINT', () => {
    console.log('Received SIGINT. Closing server gracefully...');
    shutdown();
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
