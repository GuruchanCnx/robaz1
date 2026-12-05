import http from 'node:http';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import promptpayHandler from './api/promptpay.js';
import shopifyHandler from './api/shopify.js';
import trackingHandler from './api/tracking.js';
import uploadHandler from './api/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';
const disableHmr = process.env.DISABLE_HMR === 'true';

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Static uploads directory
  app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
    },
  }));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  // Mount remaining utility API handlers (PromptPay, Shopify, tracking & local upload)
  const mount = (route, handler) => {
    app.all(route, async (req, res, next) => {
      try {
        await handler(req, res);
      } catch (err) {
        next(err);
      }
    });
  };

  mount('/api/promptpay', promptpayHandler);
  mount('/api/shopify', shopifyHandler);
  mount('/api/tracking', trackingHandler);
  mount('/api/upload', uploadHandler);

  let vite = null;
  if (!isProd) {
    const { createServer } = await import('vite');
    vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: {
          server: httpServer,
          overlay: !disableHmr,
        },
        watch: disableHmr ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, () => {
    console.log(`Rosette Bazaar listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    try {
      if (vite) await vite.close();
    } catch {
      // ignore close errors during shutdown
    }
    httpServer.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 1000).unref();
  };

  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

startServer();
