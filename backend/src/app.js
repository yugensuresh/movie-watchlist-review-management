import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MovieStore } from './storage/movieStore.js';
import { createMoviesRouter } from './routes/movies.js';
import { createStatisticsRouter } from './routes/statistics.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_DATA_FILE = path.resolve(__dirname, '../data/movies.json');

export function createApp({ dataFilePath = process.env.MOVIES_DATA_PATH || DEFAULT_DATA_FILE } = {}) {
  const app = express();
  const store = new MovieStore(dataFilePath);

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', app: 'Flames' });
  });

  app.use('/api/movies', createMoviesRouter(store));
  app.use('/api/statistics', createStatisticsRouter(store));

  // Malformed JSON error handler
  app.use((err, _req, res, next) => {
    if (err?.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON payload' });
    }
    return next(err);
  });

  // Fallback 404 for unknown API routes
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  // Global error handler
  app.use((err, _req, res, _next) => {
    console.error('[Flames API Error]', err);
    res.status(err.statusCode || 500).json({
      error: err.message || 'Internal server error',
    });
  });

  return { app, store };
}
