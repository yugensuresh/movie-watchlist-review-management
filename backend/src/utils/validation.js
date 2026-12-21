import crypto from 'node:crypto';

export const VALID_STATUSES = ['PLANNED', 'WATCHING', 'WATCHED'];

const MAX_YEAR = new Date().getFullYear() + 5;
const MIN_YEAR = 1888;

export class ValidationError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.details = details;
  }
}

function getTodayDateString() {
  return new Date().toISOString().slice(0, 10);
}

function isValidHttpUrl(value) {
  if (value.startsWith('/')) {
    return true;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function parseOptionalInt(value, fieldName, min, max, errors) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(num) || num < min || num > max) {
    errors.push(`${fieldName} must be an integer between ${min} and ${max}`);
    return null;
  }
  return num;
}

function parseWatchedDate(value, errors) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    errors.push('watchedDate must be a valid date string (YYYY-MM-DD)');
    return null;
  }
  const trimmed = value.trim();
  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number(dateOnlyMatch[1]);
    const month = Number(dateOnlyMatch[2]);
    const day = Number(dateOnlyMatch[3]);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      errors.push('watchedDate is not a valid calendar date');
      return null;
    }
    return trimmed;
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    errors.push('watchedDate must be a valid date string (YYYY-MM-DD)');
    return null;
  }
  return parsed.toISOString().slice(0, 10);
}

export function validateCreateMovie(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('Request body must be a JSON object');
  }

  const errors = [];

  const title = typeof payload.title === 'string' ? payload.title.trim() : '';
  if (!title) {
    errors.push('title is required');
  } else if (title.length > 200) {
    errors.push('title must be 200 characters or fewer');
  }

  const genre = typeof payload.genre === 'string' ? payload.genre.trim() : '';
  if (!genre) {
    errors.push('genre is required');
  } else if (genre.length > 80) {
    errors.push('genre must be 80 characters or fewer');
  }

  let releaseYear = null;
  if (payload.releaseYear === undefined || payload.releaseYear === null || payload.releaseYear === '') {
    errors.push('releaseYear is required');
  } else {
    releaseYear = parseOptionalInt(payload.releaseYear, 'releaseYear', MIN_YEAR, MAX_YEAR, errors);
  }

  const duration = parseOptionalInt(payload.duration, 'duration', 1, 1200, errors);

  const director =
    payload.director === undefined || payload.director === null
      ? ''
      : typeof payload.director === 'string'
        ? payload.director.trim()
        : (errors.push('director must be a string'), '');

  let posterUrl = '';
  if (payload.posterUrl !== undefined && payload.posterUrl !== null && payload.posterUrl !== '') {
    if (typeof payload.posterUrl !== 'string') {
      errors.push('posterUrl must be a string');
    } else {
      posterUrl = payload.posterUrl.trim();
      if (posterUrl && !isValidHttpUrl(posterUrl)) {
        errors.push('posterUrl must be a valid http(s) URL');
      }
    }
  }

  const description =
    payload.description === undefined || payload.description === null
      ? ''
      : typeof payload.description === 'string'
        ? payload.description.trim()
        : (errors.push('description must be a string'), '');

  const status = payload.status === undefined ? 'PLANNED' : payload.status;
  if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
    errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  const rating = parseOptionalInt(payload.rating, 'rating', 1, 10, errors);

  const review =
    payload.review === undefined || payload.review === null
      ? ''
      : typeof payload.review === 'string'
        ? payload.review.trim()
        : (errors.push('review must be a string'), '');

  let isFavorite = false;
  if (payload.isFavorite !== undefined) {
    if (typeof payload.isFavorite !== 'boolean') {
      errors.push('isFavorite must be a boolean');
    } else {
      isFavorite = payload.isFavorite;
    }
  }

  let watchedDate = parseWatchedDate(payload.watchedDate, errors);
  if (status === 'WATCHED' && !watchedDate && errors.length === 0) {
    watchedDate = getTodayDateString();
  }
  if (status !== 'WATCHED') {
    watchedDate = null;
  }

  if (errors.length > 0) {
    throw new ValidationError(errors[0], errors);
  }

  return {
    id: crypto.randomUUID(),
    title,
    releaseYear,
    genre,
    duration,
    director,
    posterUrl,
    description,
    status,
    rating,
    review,
    isFavorite,
    addedDate: new Date().toISOString(),
    watchedDate,
  };
}

export function validateUpdateMovie(existingMovie, payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('Request body must be a JSON object');
  }

  const errors = [];
  const has = (key) => Object.prototype.hasOwnProperty.call(payload, key);

  let title = existingMovie.title;
  if (has('title')) {
    title = typeof payload.title === 'string' ? payload.title.trim() : '';
    if (!title) {
      errors.push('title cannot be empty');
    } else if (title.length > 200) {
      errors.push('title must be 200 characters or fewer');
    }
  }

  let genre = existingMovie.genre;
  if (has('genre')) {
    genre = typeof payload.genre === 'string' ? payload.genre.trim() : '';
    if (!genre) {
      errors.push('genre cannot be empty');
    } else if (genre.length > 80) {
      errors.push('genre must be 80 characters or fewer');
    }
  }

  let releaseYear = existingMovie.releaseYear;
  if (has('releaseYear')) {
    if (payload.releaseYear === null || payload.releaseYear === '') {
      errors.push('releaseYear cannot be empty');
    } else {
      releaseYear = parseOptionalInt(payload.releaseYear, 'releaseYear', MIN_YEAR, MAX_YEAR, errors);
    }
  }

  let duration = existingMovie.duration ?? null;
  if (has('duration')) {
    duration = parseOptionalInt(payload.duration, 'duration', 1, 1200, errors);
  }

  let director = existingMovie.director ?? '';
  if (has('director')) {
    if (payload.director === null || payload.director === undefined) {
      director = '';
    } else if (typeof payload.director !== 'string') {
      errors.push('director must be a string');
    } else {
      director = payload.director.trim();
    }
  }

  let posterUrl = existingMovie.posterUrl ?? '';
  if (has('posterUrl')) {
    if (payload.posterUrl === null || payload.posterUrl === undefined || payload.posterUrl === '') {
      posterUrl = '';
    } else if (typeof payload.posterUrl !== 'string') {
      errors.push('posterUrl must be a string');
    } else {
      posterUrl = payload.posterUrl.trim();
      if (posterUrl && !isValidHttpUrl(posterUrl)) {
        errors.push('posterUrl must be a valid http(s) URL');
      }
    }
  }

  let description = existingMovie.description ?? '';
  if (has('description')) {
    if (payload.description === null || payload.description === undefined) {
      description = '';
    } else if (typeof payload.description !== 'string') {
      errors.push('description must be a string');
    } else {
      description = payload.description.trim();
    }
  }

  let status = existingMovie.status;
  if (has('status')) {
    if (typeof payload.status !== 'string' || !VALID_STATUSES.includes(payload.status)) {
      errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
    } else {
      status = payload.status;
    }
  }

  let rating = existingMovie.rating ?? null;
  if (has('rating')) {
    rating = parseOptionalInt(payload.rating, 'rating', 1, 10, errors);
  }

  let review = existingMovie.review ?? '';
  if (has('review')) {
    if (payload.review === null || payload.review === undefined) {
      review = '';
    } else if (typeof payload.review !== 'string') {
      errors.push('review must be a string');
    } else {
      review = payload.review.trim();
    }
  }

  let isFavorite = Boolean(existingMovie.isFavorite);
  if (has('isFavorite')) {
    if (typeof payload.isFavorite !== 'boolean') {
      errors.push('isFavorite must be a boolean');
    } else {
      isFavorite = payload.isFavorite;
    }
  }

  let watchedDate = existingMovie.watchedDate ?? null;
  if (has('watchedDate')) {
    watchedDate = parseWatchedDate(payload.watchedDate, errors);
  }

  if (status === 'WATCHED' && !watchedDate && errors.length === 0) {
    watchedDate = getTodayDateString();
  }
  if (status !== 'WATCHED') {
    watchedDate = null;
  }

  if (errors.length > 0) {
    throw new ValidationError(errors[0], errors);
  }

  return {
    ...existingMovie,
    title,
    releaseYear,
    genre,
    duration,
    director,
    posterUrl,
    description,
    status,
    rating,
    review,
    isFavorite,
    watchedDate,
  };
}
