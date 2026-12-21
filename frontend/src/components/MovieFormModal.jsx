import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { COMMON_GENRES, MOVIE_STATUSES } from '../constants/movieConstants';
import { RatingSelector } from './RatingStars';

const EMPTY_FORM = {
  title: '',
  releaseYear: String(new Date().getFullYear()),
  genre: '',
  duration: '',
  director: '',
  posterUrl: '',
  description: '',
  status: 'PLANNED',
  rating: null,
  review: '',
  isFavorite: false,
  watchedDate: '',
};

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

export default function MovieFormModal({ isOpen, initialMovie, onClose, onSubmit }) {
  const isEditing = Boolean(initialMovie);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (initialMovie) {
      setForm({
        title: initialMovie.title || '',
        releaseYear: initialMovie.releaseYear ? String(initialMovie.releaseYear) : '',
        genre: initialMovie.genre || '',
        duration:
          initialMovie.duration !== null && initialMovie.duration !== undefined
            ? String(initialMovie.duration)
            : '',
        director: initialMovie.director || '',
        posterUrl: initialMovie.posterUrl || '',
        description: initialMovie.description || '',
        status: initialMovie.status || 'PLANNED',
        rating: initialMovie.rating ?? null,
        review: initialMovie.review || '',
        isFavorite: Boolean(initialMovie.isFavorite),
        watchedDate: initialMovie.watchedDate || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setError('');
  }, [isOpen, initialMovie]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleStatusChange = (nextStatus) => {
    setForm((prev) => ({
      ...prev,
      status: nextStatus,
      watchedDate:
        nextStatus === 'WATCHED'
          ? prev.watchedDate || getTodayDate()
          : '',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedTitle = form.title.trim();
    const trimmedGenre = form.genre.trim();
    const parsedYear = Number(form.releaseYear);

    if (!trimmedTitle) {
      setError('Movie title is required.');
      return;
    }
    if (!trimmedGenre) {
      setError('Genre is required.');
      return;
    }
    if (!Number.isInteger(parsedYear) || parsedYear < 1888 || parsedYear > new Date().getFullYear() + 5) {
      setError(`Release year must be a valid year between 1888 and ${new Date().getFullYear() + 5}.`);
      return;
    }

    let parsedDuration = null;
    if (form.duration.trim() !== '') {
      parsedDuration = Number(form.duration);
      if (!Number.isInteger(parsedDuration) || parsedDuration < 1 || parsedDuration > 1200) {
        setError('Duration must be a whole number of minutes between 1 and 1200.');
        return;
      }
    }

    const trimmedPosterUrl = form.posterUrl.trim();
    if (trimmedPosterUrl && !trimmedPosterUrl.startsWith('/')) {
      try {
        const parsedUrl = new URL(trimmedPosterUrl);
        if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
          setError('Poster URL must be an http(s) URL or local path starting with /.');
          return;
        }
      } catch {
        setError('Poster URL must be a valid http(s) URL or local path starting with /.');
        return;
      }
    }

    const payload = {
      title: trimmedTitle,
      releaseYear: parsedYear,
      genre: trimmedGenre,
      duration: parsedDuration,
      director: form.director.trim(),
      posterUrl: trimmedPosterUrl,
      description: form.description.trim(),
      status: form.status,
      rating: form.rating === null || form.rating === '' ? null : Number(form.rating),
      review: form.review.trim(),
      isFavorite: Boolean(form.isFavorite),
      watchedDate: form.status === 'WATCHED' ? form.watchedDate || getTodayDate() : null,
    };

    try {
      setIsSubmitting(true);
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save movie.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-form-title"
    >
      <div className="my-8 w-full max-w-2xl rounded-2xl border border-slate-700 bg-[#243044] shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700/80 px-6 py-4">
          <div>
            <h2 id="movie-form-title" className="text-lg font-semibold text-[#F9FAFB]">
              {isEditing ? 'Edit movie' : 'Add movie'}
            </h2>
            <p className="text-xs text-slate-400">
              {isEditing
                ? 'Update movie metadata, watch status, rating, or review.'
                : 'Manually enter movie details for your Flames collection.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[80vh] overflow-y-auto p-6">
          {error && (
            <div
              role="alert"
              className="mb-4 rounded-lg border border-red-500/40 bg-red-950/50 px-4 py-2.5 text-sm text-red-200"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Title */}
            <div className="sm:col-span-2">
              <label htmlFor="field-title" className="mb-1.5 block text-xs font-medium text-slate-300">
                Title <span className="text-[#E50914]">*</span>
              </label>
              <input
                id="field-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Space Journey"
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            {/* Release Year */}
            <div>
              <label htmlFor="field-year" className="mb-1.5 block text-xs font-medium text-slate-300">
                Release year <span className="text-[#E50914]">*</span>
              </label>
              <input
                id="field-year"
                type="number"
                required
                min="1888"
                max={new Date().getFullYear() + 5}
                value={form.releaseYear}
                onChange={(e) => setForm({ ...form, releaseYear: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            {/* Genre */}
            <div>
              <label htmlFor="field-genre" className="mb-1.5 block text-xs font-medium text-slate-300">
                Genre <span className="text-[#E50914]">*</span>
              </label>
              <input
                id="field-genre"
                type="text"
                list="flames-genre-list"
                required
                value={form.genre}
                onChange={(e) => setForm({ ...form, genre: e.target.value })}
                placeholder="e.g. Sci-Fi"
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
              <datalist id="flames-genre-list">
                {COMMON_GENRES.map((g) => (
                  <option key={g} value={g} />
                ))}
              </datalist>
            </div>

            {/* Duration */}
            <div>
              <label htmlFor="field-duration" className="mb-1.5 block text-xs font-medium text-slate-300">
                Duration (minutes)
              </label>
              <input
                id="field-duration"
                type="number"
                min="1"
                max="1200"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="e.g. 128"
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            {/* Director */}
            <div>
              <label htmlFor="field-director" className="mb-1.5 block text-xs font-medium text-slate-300">
                Director
              </label>
              <input
                id="field-director"
                type="text"
                value={form.director}
                onChange={(e) => setForm({ ...form, director: e.target.value })}
                placeholder="e.g. Christopher Nolan"
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            {/* Status */}
            <div>
              <label htmlFor="field-status" className="mb-1.5 block text-xs font-medium text-slate-300">
                Watch status
              </label>
              <select
                id="field-status"
                value={form.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              >
                {MOVIE_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Watched Date */}
            <div>
              <label htmlFor="field-watched-date" className="mb-1.5 block text-xs font-medium text-slate-300">
                Watched date
              </label>
              <input
                id="field-watched-date"
                type="date"
                disabled={form.status !== 'WATCHED'}
                value={form.watchedDate}
                onChange={(e) => setForm({ ...form, watchedDate: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914] disabled:cursor-not-allowed disabled:opacity-45"
              />
            </div>

            {/* Poster URL */}
            <div className="sm:col-span-2">
              <label htmlFor="field-poster" className="mb-1.5 block text-xs font-medium text-slate-300">
                Poster URL (optional)
              </label>
              <input
                id="field-poster"
                type="text"
                value={form.posterUrl}
                onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
                placeholder="https://example.com/poster.jpg or /posters/movie.png"
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label htmlFor="field-description" className="mb-1.5 block text-xs font-medium text-slate-300">
                Description
              </label>
              <textarea
                id="field-description"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Short synopsis or notes about the movie..."
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            {/* Rating */}
            <div className="sm:col-span-2">
              <span id="modal-rating-label" className="mb-1.5 block text-xs font-medium text-slate-300">
                Personal rating (1–10)
              </span>
              <RatingSelector
                id="modal-rating-label"
                value={form.rating}
                onChange={(rating) => setForm({ ...form, rating })}
              />
            </div>

            {/* Review */}
            <div className="sm:col-span-2">
              <label htmlFor="field-review" className="mb-1.5 block text-xs font-medium text-slate-300">
                Personal review
              </label>
              <textarea
                id="field-review"
                rows={3}
                value={form.review}
                onChange={(e) => setForm({ ...form, review: e.target.value })}
                placeholder="Write your thoughts, favorite scenes, or takeaway..."
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>

            {/* Favorite */}
            <div className="sm:col-span-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={form.isFavorite}
                  onChange={(e) => setForm({ ...form, isFavorite: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-600 bg-[#101827] text-[#E50914] focus:ring-[#E50914]"
                />
                Mark as favorite movie
              </label>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-700/80 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-[#E50914] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#C80812] disabled:opacity-50"
            >
              {isSubmitting ? 'Saving...' : isEditing ? 'Save changes' : 'Add movie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
