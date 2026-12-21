import { Router } from 'express';
import { calculateStatistics } from '../utils/statistics.js';

export function createStatisticsRouter(store) {
  const router = Router();

  // GET /api/statistics — return calculated viewing statistics
  router.get('/', async (_req, res, next) => {
    try {
      const movies = await store.getAll();
      const stats = calculateStatistics(movies);
      res.json(stats);
    } catch (err) {
      next(err);
    }
  });

  return router;
}
