import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import promptpayHandler from './api/promptpay.js';
import uploadHandler from './api/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '25mb' }));
  app.use(express.urlencoded({ extended: true, limit: '25mb' }));

  // Static uploads directory
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

  // Mount remaining utility API handlers (PromptPay & local upload)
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
  mount('/api/upload', uploadHandler);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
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

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Rosette Bazaar listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
