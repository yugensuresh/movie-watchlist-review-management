import { Router } from 'express';
import {
  VALID_STATUSES,
  ValidationError,
  validateCreateMovie,
  validateUpdateMovie,
} from '../utils/validation.js';

export function createMoviesRouter(store) {
  const router = Router();

  // GET /api/movies — list with optional search and filters
  router.get('/', async (req, res, next) => {
    try {
      const { search, genre, year, status, rating, minRating, isFavorite, sort } = req.query;
      let movies = await store.getAll();

      if (typeof search === 'string' && search.trim()) {
        const query = search.trim().toLowerCase();
        movies = movies.filter((movie) => movie.title.toLowerCase().includes(query));
      }

      if (typeof genre === 'string' && genre.trim() && genre.trim().toUpperCase() !== 'ALL') {
        const targetGenre = genre.trim().toLowerCase();
        movies = movies.filter((movie) => (movie.genre || '').toLowerCase() === targetGenre);
      }

      if (typeof year === 'string' && year.trim() && year.trim().toUpperCase() !== 'ALL') {
        const parsedYear = Number(year);
        if (!Number.isInteger(parsedYear)) {
          return res.status(400).json({ error: 'year filter must be a valid integer' });
        }
        movies = movies.filter((movie) => movie.releaseYear === parsedYear);
      }

      if (typeof status === 'string' && status.trim() && status.trim().toUpperCase() !== 'ALL') {
        const normalizedStatus = status.trim().toUpperCase();
        if (normalizedStatus === 'WATCHLIST') {
          movies = movies.filter((movie) => movie.status === 'PLANNED' || movie.status === 'WATCHING');
        } else if (VALID_STATUSES.includes(normalizedStatus)) {
          movies = movies.filter((movie) => movie.status === normalizedStatus);
        } else {
          return res.status(400).json({
            error: `status filter must be one of: ${VALID_STATUSES.join(', ')}, WATCHLIST`,
          });
        }
      }

      if (typeof minRating === 'string' && minRating.trim()) {
        const min = Number(minRating);
        if (Number.isNaN(min) || min < 1 || min > 10) {
          return res.status(400).json({ error: 'minRating filter must be between 1 and 10' });
        }
        movies = movies.filter((movie) => typeof movie.rating === 'number' && movie.rating >= min);
      }

      if (typeof rating === 'string' && rating.trim() && rating.trim().toUpperCase() !== 'ALL') {
        const exact = Number(rating);
        if (!Number.isInteger(exact) || exact < 1 || exact > 10) {
          return res.status(400).json({ error: 'rating filter must be an integer between 1 and 10' });
        }
        movies = movies.filter((movie) => movie.rating === exact);
      }

      if (typeof isFavorite === 'string' && isFavorite.trim()) {
        if (isFavorite === 'true') {
          movies = movies.filter((movie) => Boolean(movie.isFavorite));
        } else if (isFavorite === 'false') {
          movies = movies.filter((movie) => !movie.isFavorite);
        } else {
          return res.status(400).json({ error: 'isFavorite filter must be true or false' });
        }
      }

      // Default sort: newest addedDate first
      const sortMode = typeof sort === 'string' ? sort.trim() : 'newest';
      movies = [...movies].sort((a, b) => {
        switch (sortMode) {
          case 'oldest':
            return new Date(a.addedDate) - new Date(b.addedDate);
          case 'rating':
            return (b.rating ?? -1) - (a.rating ?? -1);
          case 'title':
            return a.title.localeCompare(b.title);
          case 'year':
            return (b.releaseYear ?? 0) - (a.releaseYear ?? 0);
          case 'watchedDate':
            return (b.watchedDate || '').localeCompare(a.watchedDate || '');
          case 'newest':
          default:
            return new Date(b.addedDate) - new Date(a.addedDate);
        }
      });

      res.json(movies);
    } catch (err) {
      next(err);
    }
  });

  // GET /api/movies/:id — retrieve single movie
  router.get('/:id', async (req, res, next) => {
    try {
      const movie = await store.getById(req.params.id);
      if (!movie) {
        return res.status(404).json({ error: 'Movie not found' });
      }
      res.json(movie);
    } catch (err) {
      next(err);
    }
  });

  // POST /api/movies — create movie
  router.post('/', async (req, res, next) => {
    try {
      const movie = validateCreateMovie(req.body);
      const created = await store.create(movie);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof ValidationError) {
        return res.status(err.statusCode).json({ error: err.message, details: err.details });
      }
      next(err);
    }
  });

  // PUT /api/movies/:id — update movie
  router.put('/:id', async (req, res, next) => {
    try {
      const updated = await store.update(req.params.id, (existing) =>
        validateUpdateMovie(existing, req.body)
      );
      if (!updated) {
        return res.status(404).json({ error: 'Movie not found' });
      }
      res.json(updated);
    } catch (err) {
      if (err instanceof ValidationError) {
        return res.status(err.statusCode).json({ error: err.message, details: err.details });
      }
      next(err);
    }
  });

  // DELETE /api/movies/:id — remove movie
  router.delete('/:id', async (req, res, next) => {
    try {
      const deleted = await store.remove(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: 'Movie not found' });
      }
      res.json({ message: 'Movie deleted successfully', id: req.params.id });
    } catch (err) {
      next(err);
    }
  });

  return router;
}
