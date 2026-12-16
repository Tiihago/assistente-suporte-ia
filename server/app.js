import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express from 'express';
import helmet from 'helmet';
import { AppError } from './errors.js';
import { logger } from './logger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { createRequireAdmin } from './middlewares/requireAdmin.js';
import { assistantRoutes } from './modules/assistant/routes.js';
import { createAssistantService } from './modules/assistant/service.js';
import { createDocumentsRepository } from './modules/documents/repository.js';
import { documentsRoutes } from './modules/documents/routes.js';
import { createDocumentsService } from './modules/documents/service.js';
import { createFeedbackRepository } from './modules/feedback/repository.js';
import { feedbackRoutes } from './modules/feedback/routes.js';
import { createTicketsRepository } from './modules/tickets/repository.js';
import { ticketsRoutes } from './modules/tickets/routes.js';

const webDir = fileURLToPath(new URL('../dist', import.meta.url));

// Recebe banco e IA prontos: nos testes, entram versões em memória.
export function createApp({ db, ai, adminToken, minSimilarity, askLimit }) {
  const documents = createDocumentsService({ ai, repository: createDocumentsRepository(db) });
  const assistant = createAssistantService({ ai, documents, minSimilarity });
  const requireAdmin = createRequireAdmin(adminToken);

  const app = express();
  app.use(helmet({ contentSecurityPolicy: { directives: { 'upgrade-insecure-requests': null } } }));
  app.use(express.json({ limit: '20kb' }));
  app.use((req, res, next) => {
    req.id = randomUUID();
    res.set('X-Request-Id', req.id);
    const start = performance.now();
    res.on('finish', () => {
      if (!req.originalUrl.startsWith('/api')) return;
      logger.info('request', { requestId: req.id, method: req.method, path: req.originalUrl, status: res.statusCode, ms: Math.round(performance.now() - start) });
    });
    next();
  });

  app.get('/api/health', async (_req, res) => {
    await db.query('SELECT 1');
    res.json({ status: 'ok', mode: ai.mode });
  });
  app.use('/api/ask', assistantRoutes(assistant, { askLimit }));
  app.use('/api/documents', documentsRoutes(documents, requireAdmin));
  app.use('/api/tickets', ticketsRoutes(createTicketsRepository(db), requireAdmin));
  app.use('/api/feedback', feedbackRoutes(createFeedbackRepository(db), requireAdmin));
  app.use('/api', () => {
    throw new AppError(404, 'NOT_FOUND', 'Rota não encontrada.');
  });

  app.use(express.static(webDir));
  app.use(errorHandler);

  return { app, documents, assistant };
}
