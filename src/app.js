import Fastify from 'fastify';
import crypto from 'node:crypto';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { initDb } from './db.js';
import { loadData } from './config.js';
import healthRoutes from './routes/health.js';
import contentRoutes from './routes/content.js';
import contactRoutes from './routes/contact.js';
import adminRoutes from './routes/admin.js';

export async function buildApp() {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport:
        process.env.NODE_ENV !== 'production'
          ? { target: 'pino-pretty', options: { colorize: true } }
          : undefined,
    },
    genReqId: () => crypto.randomUUID(),
  });

  await app.register(cors, {
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    methods: ['GET', 'POST', 'OPTIONS'],
  });

  await app.register(rateLimit, {
    max: 100,
    timeWindow: '1 minute',
  });

  await app.register(swagger, {
    openapi: {
      info: {
        title: 'Portfolio API',
        version: '1.0.0',
        description: 'Backend API for the portfolio site',
      },
    },
  });

  await app.register(swaggerUi, {
    routePrefix: '/docs',
  });

  await app.register(healthRoutes);
  await app.register(contentRoutes);
  await app.register(contactRoutes);
  await app.register(adminRoutes);

  const dbPath = process.env.DB_PATH || './data/contacts.db';
  initDb(dbPath);

  loadData();

  return app;
}
