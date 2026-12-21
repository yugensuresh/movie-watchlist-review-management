import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

export class MovieStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.writeQueue = Promise.resolve();
  }

  async ensureFileExists() {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });
    try {
      await fs.access(this.filePath);
    } catch {
      await this.writeAtomic([]);
    }
  }

  async readRaw() {
    await this.ensureFileExists();
    const content = await fs.readFile(this.filePath, 'utf8');
    if (!content.trim()) {
      return [];
    }
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed)) {
      throw new Error('Movie data file must contain a JSON array');
    }
    return parsed;
  }

  async writeAtomic(movies) {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });

    const tempName = `${path.basename(this.filePath)}.${process.pid}.${crypto.randomUUID()}.tmp`;
    const tempPath = path.join(dir, tempName);
    const payload = `${JSON.stringify(movies, null, 2)}\n`;

    try {
      await fs.writeFile(tempPath, payload, 'utf8');
      await fs.rename(tempPath, this.filePath);
    } catch (err) {
      try {
        await fs.unlink(tempPath);
      } catch {
        // Ignore cleanup errors if temp file was never created or already moved
      }
      throw err;
    }
  }

  enqueue(operation) {
    const next = this.writeQueue.then(operation, operation);
    this.writeQueue = next.catch(() => {});
    return next;
  }

  async getAll() {
    // Wait for any pending writes so reads see committed state
    await this.writeQueue.catch(() => {});
    return this.readRaw();
  }

  async getById(id) {
    const movies = await this.getAll();
    return movies.find((movie) => movie.id === id) || null;
  }

  async create(movie) {
    return this.enqueue(async () => {
      const movies = await this.readRaw();
      const updated = [movie, ...movies];
      await this.writeAtomic(updated);
      return movie;
    });
  }

  async update(id, updater) {
    return this.enqueue(async () => {
      const movies = await this.readRaw();
      const index = movies.findIndex((movie) => movie.id === id);
      if (index === -1) {
        return null;
      }
      const updatedMovie = await updater(movies[index]);
      const nextMovies = [...movies];
      nextMovies[index] = updatedMovie;
      await this.writeAtomic(nextMovies);
      return updatedMovie;
    });
  }

  async remove(id) {
    return this.enqueue(async () => {
      const movies = await this.readRaw();
      const index = movies.findIndex((movie) => movie.id === id);
      if (index === -1) {
        return false;
      }
      const nextMovies = movies.filter((movie) => movie.id !== id);
      await this.writeAtomic(nextMovies);
      return true;
    });
  }
}
