import { afterEach, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';

describe('Flames Movie Watchlist API & Persistence', () => {
  let tempDir;
  let dataFilePath;
  let app;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'flames-test-'));
    dataFilePath = path.join(tempDir, 'movies.json');
    ({ app } = createApp({ dataFilePath }));
  });

  afterEach(async () => {
    await fs.rm(tempDir, { recursive: true, force: true });
  });

  it('returns health check for Flames', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.app, 'Flames');
  });

  it('creates, retrieves, updates, deletes, and persists movie records across backend restarts', async () => {
    // Create movie
    const createRes = await request(app).post('/api/movies').send({
      title: 'Interstellar',
      releaseYear: 2014,
      genre: 'Sci-Fi',
      duration: 169,
      director: 'Christopher Nolan',
      status: 'PLANNED',
      description: 'Explorers travel through a wormhole in space.',
    });

    assert.equal(createRes.status, 201);
    assert.ok(createRes.body.id);
    assert.equal(createRes.body.title, 'Interstellar');
    assert.equal(createRes.body.status, 'PLANNED');
    assert.equal(createRes.body.watchedDate, null);

    const movieId = createRes.body.id;

    // Simulate backend restart by creating a new app instance reading the same JSON file
    const { app: restartedApp } = createApp({ dataFilePath });
    const getRes = await request(restartedApp).get(`/api/movies/${movieId}`);
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.title, 'Interstellar');

    // Update to WATCHED with rating and review
    const updateRes = await request(restartedApp).put(`/api/movies/${movieId}`).send({
      status: 'WATCHED',
      rating: 10,
      review: 'Masterpiece of sound and emotion.',
      isFavorite: true,
      watchedDate: '2026-12-01',
    });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.status, 'WATCHED');
    assert.equal(updateRes.body.rating, 10);
    assert.equal(updateRes.body.isFavorite, true);
    assert.equal(updateRes.body.watchedDate, '2026-12-01');

    // Delete movie
    const deleteRes = await request(restartedApp).delete(`/api/movies/${movieId}`);
    assert.equal(deleteRes.status, 200);

    const notFoundRes = await request(restartedApp).get(`/api/movies/${movieId}`);
    assert.equal(notFoundRes.status, 404);
  });

  it('rejects missing titles, invalid ratings, invalid statuses, and invalid URLs', async () => {
    const missingTitle = await request(app).post('/api/movies').send({
      title: '   ',
      releaseYear: 2024,
      genre: 'Drama',
    });
    assert.equal(missingTitle.status, 400);

    const invalidStatus = await request(app).post('/api/movies').send({
      title: 'Valid Title',
      releaseYear: 2024,
      genre: 'Drama',
      status: 'ARCHIVED',
    });
    assert.equal(invalidStatus.status, 400);

    const invalidRatingHigh = await request(app).post('/api/movies').send({
      title: 'Valid Title',
      releaseYear: 2024,
      genre: 'Drama',
      rating: 11,
    });
    assert.equal(invalidRatingHigh.status, 400);

    const invalidRatingFloat = await request(app).post('/api/movies').send({
      title: 'Valid Title',
      releaseYear: 2024,
      genre: 'Drama',
      rating: 8.5,
    });
    assert.equal(invalidRatingFloat.status, 400);

    const invalidPosterUrl = await request(app).post('/api/movies').send({
      title: 'Valid Title',
      releaseYear: 2024,
      genre: 'Drama',
      posterUrl: 'javascript:alert(1)',
    });
    assert.equal(invalidPosterUrl.status, 400);
  });

  it('filters movies accurately and calculates viewing statistics', async () => {
    await request(app).post('/api/movies').send({
      title: 'Space Odyssey',
      releaseYear: 2024,
      genre: 'Sci-Fi',
      duration: 140,
      status: 'WATCHED',
      rating: 9,
      isFavorite: true,
      watchedDate: '2026-10-10',
    });

    await request(app).post('/api/movies').send({
      title: 'Midnight Runner',
      releaseYear: 2023,
      genre: 'Thriller',
      duration: 110,
      status: 'WATCHED',
      rating: 7,
      isFavorite: false,
      watchedDate: '2026-11-15',
    });

    await request(app).post('/api/movies').send({
      title: 'Future Horizon',
      releaseYear: 2025,
      genre: 'Sci-Fi',
      duration: 125,
      status: 'PLANNED',
      isFavorite: false,
    });

    const searchRes = await request(app).get('/api/movies?search=space');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.length, 1);
    assert.equal(searchRes.body[0].title, 'Space Odyssey');

    const filterRes = await request(app).get('/api/movies?genre=Sci-Fi&status=WATCHED&minRating=8');
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.length, 1);
    assert.equal(filterRes.body[0].title, 'Space Odyssey');

    const watchlistRes = await request(app).get('/api/movies?status=WATCHLIST');
    assert.equal(watchlistRes.status, 200);
    assert.equal(watchlistRes.body.length, 1);
    assert.equal(watchlistRes.body[0].title, 'Future Horizon');

    const statsRes = await request(app).get('/api/statistics');
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.totalMovies, 3);
    assert.equal(statsRes.body.watchedCount, 2);
    assert.equal(statsRes.body.watchlistCount, 1);
    assert.equal(statsRes.body.favoritesCount, 1);
    assert.equal(statsRes.body.averageRating, 8);
    assert.equal(statsRes.body.totalWatchTimeMinutes, 250);
    assert.equal(statsRes.body.viewingActivity.length, 2);
  });

  it('serializes concurrent writes without losing records', async () => {
    const requests = Array.from({ length: 10 }, (_, idx) =>
      request(app).post('/api/movies').send({
        title: `Concurrent Movie ${idx + 1}`,
        releaseYear: 2020 + (idx % 5),
        genre: 'Action',
      })
    );

    const responses = await Promise.all(requests);
    for (const res of responses) {
      assert.equal(res.status, 201);
    }

    const listRes = await request(app).get('/api/movies');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.length, 10);
  });
});
