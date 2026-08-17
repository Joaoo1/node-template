import express, { type Express } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { errorHandler, notFoundHandler } from './common/http/errorHandler.js';
import type { AppConfig } from './config/env.js';
import type { IUsersRepository } from './modules/users/repositories/IUsersRepository.js';
import { createUsersRouter } from './modules/users/router.js';

export function createApp(config: AppConfig, usersRepository: IUsersRepository): Express {
  const app = express();
  app.set('trust proxy', config.trustProxy);
  app.use(helmet());
  app.use(express.json({ limit: '64kb', strict: true }));
  app.use(
    rateLimit({
      windowMs: config.rateLimitWindowMs,
      limit: config.rateLimitMax,
      standardHeaders: 'draft-8',
      legacyHeaders: false,
    })
  );

  const writeRateLimiter = rateLimit({
    windowMs: config.rateLimitWindowMs,
    limit: config.writeRateLimitMax,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  });

  app.get('/health', (_request, response) => response.status(200).json({ status: 'ok' }));
  app.use('/api/v1/users', createUsersRouter(usersRepository, writeRateLimiter));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
