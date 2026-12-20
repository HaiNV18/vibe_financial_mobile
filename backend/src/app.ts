import compression from 'compression';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import apiV1Routes from './routes';
import healthRoutes from './routes/health.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: '*',
      methods: ['GET', 'POST', 'OPTIONS'],
    })
  );
  app.use(compression());
  app.use(express.json());
  app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev'));

  app.get('/', (_req, res) => {
    res.json({
      service: 'VN Finance Pulse API',
      version: '1.0.0',
      endpoints: [
        'GET /health',
        'GET /api/v1/dashboard',
        'GET /api/v1/gold',
        'GET /api/v1/fx',
        'GET /api/v1/fx/convert?amount=100&from=USD&to=VND',
        'GET /api/v1/stocks',
        'POST /api/v1/cache/clear',
      ],
    });
  });

  app.use('/health', healthRoutes);
  app.use('/api/v1', apiV1Routes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
