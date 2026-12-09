import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { healthRouter } from './routes/health.js';
import { createRequireAuth, createOptionalAuth } from './middleware/requireAuth.js';
import { requireVerified } from './middleware/requireVerified.js';
import { requireAdmin } from './middleware/requireAdmin.js';
import { createContainer } from './composition/createContainer.js';
import { buildModuleRoutes } from './composition/registerModules.js';

export function createApp(customDeps = {}) {
  const app = express();

  app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials: true,
  }));
  app.use(express.json());

  const deps = createContainer(customDeps);
  const middlewares = {
    requireAuth: createRequireAuth(deps.tokenSigner),
    optionalAuth: createOptionalAuth(deps.tokenSigner),
    requireVerified,
    requireAdmin,
  };

  app.get('/', (req, res, next) => {
    if (process.env.NODE_ENV === 'production') return next();
    res.status(200).json({
      name: 'TeamMatch API Server',
      status: 'active',
      healthEndpoint: '/health',
      frontendUrl: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    });
  });

  app.use('/health', healthRouter);

  const moduleRoutes = buildModuleRoutes(deps, middlewares);
  for (const [mountPath, router] of moduleRoutes) {
    app.use(mountPath, router);
  }

  const clientDistCandidates = [
    path.resolve(process.cwd(), 'client/dist'),
    path.resolve(process.cwd(), '../client/dist'),
  ];
  const clientDistPath = clientDistCandidates.find((dir) => fs.existsSync(dir));

  if (process.env.NODE_ENV === 'production' && clientDistPath) {
    const apiPrefixes = ['/health', ...moduleRoutes.map(([mountPath]) => mountPath), '/api'];
    app.use(express.static(clientDistPath));
    app.get('*', (req, res, next) => {
      if (apiPrefixes.some((prefix) => req.path.startsWith(prefix))) {
        return next();
      }
      res.sendFile(path.join(clientDistPath, 'index.html'));
    });
  }

  app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
  });

  return app;
}
