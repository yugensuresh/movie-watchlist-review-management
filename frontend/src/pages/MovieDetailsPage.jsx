import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Heart,
  Pencil,
  Play,
  Save,
  Trash2,
  User,
} from 'lucide-react';
import {
  extractErrorMessage,
  fetchMovieById,
  updateMovie,
} from '../api/moviesApi';
import ErrorBanner from '../components/ErrorBanner';
import { RatingBadge, RatingSelector } from '../components/RatingStars';
import {
  MOVIE_STATUSES,
  STATUS_BADGE_STYLES,
  STATUS_LABELS,
  formatDate,
  formatRuntime,
  getGenreGradient,
} from '../constants/movieConstants';

export default function MovieDetailsPage({
  refreshTrigger,
  onEditMovie,
  onDeleteMovie,
  onMovieUpdated,
}) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [imgError, setImgError] = useState(false);

  // Local review/rating/status draft state
  const [rating, setRating] = useState(null);
  const [review, setReview] = useState('');
  const [watchedDate, setWatchedDate] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');

  const loadMovie = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setImgError(false);
      const data = await fetchMovieById(id);
      setMovie(data);
      setRating(data.rating ?? null);
      setReview(data.review || '');
      setWatchedDate(data.watchedDate || '');
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load movie details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMovie();
  }, [loadMovie, refreshTrigger]);

  const handleQuickUpdate = async (patch) => {
    if (!movie) return;
    setSaveError('');
    setSaveMessage('');
    try {
      const updated = await updateMovie(movie.id, patch);
      setMovie(updated);
      setWatchedDate(updated.watchedDate || '');
      onMovieUpdated?.();
    } catch (err) {
      setSaveError(extractErrorMessage(err, 'Failed to update movie.'));
    }
  };

  const handleSaveRatingAndReview = async (e) => {
    e.preventDefault();
    if (!movie) return;
    setSavingReview(true);
    setSaveError('');
    setSaveMessage('');
    try {
      const updated = await updateMovie(movie.id, {
        rating,
        review: review.trim(),
        ...(movie.status === 'WATCHED' && watchedDate ? { watchedDate } : {}),
      });
      setMovie(updated);
      setRating(updated.rating ?? null);
      setReview(updated.review || '');
      setWatchedDate(updated.watchedDate || '');
      setSaveMessage('Rating and review saved.');
      onMovieUpdated?.();
    } catch (err) {
      setSaveError(extractErrorMessage(err, 'Failed to save rating and review.'));
    } finally {
      setSavingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-32 animate-pulse rounded bg-slate-800" />
        <div className="h-72 animate-pulse rounded-2xl bg-[#243044]" />
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="space-y-5">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all movies
        </Link>
        <ErrorBanner message={error || 'Movie record not found.'} onRetry={loadMovie} />
      </div>
    );
  }

  const runtime = formatRuntime(movie.duration);
  const showPosterImage = Boolean(movie.posterUrl && !imgError);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/movies"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to all movies
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleQuickUpdate({ isFavorite: !movie.isFavorite })}
            aria-pressed={Boolean(movie.isFavorite)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
              movie.isFavorite
                ? 'border-[#E50914]/50 bg-[#E50914]/15 text-[#E50914]'
                : 'border-slate-700 bg-[#243044] text-slate-200 hover:bg-slate-700'
            }`}
          >
            <Heart className={`h-4 w-4 ${movie.isFavorite ? 'fill-[#E50914]' : ''}`} />
            {movie.isFavorite ? 'Favorited' : 'Favorite'}
          </button>

          <button
            type="button"
            onClick={() => onEditMovie(movie)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#243044] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
          >
            <Pencil className="h-4 w-4" />
            Edit
          </button>

          <button
            type="button"
            onClick={() =>
              onDeleteMovie(movie, () => {
                navigate('/movies');
              })
            }
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-950/40 px-3.5 py-2 text-xs font-semibold text-red-200 transition hover:bg-[#E50914] hover:text-white"
          >
            <Trash2 className="h-4 w-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Hero Details Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-700/70 bg-[#243044] shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Poster / Artwork */}
          <div className="relative aspect-[16/10] bg-[#101827] md:col-span-4 md:aspect-auto md:min-h-[320px]">
            {showPosterImage ? (
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${getGenreGradient(
                  movie.genre
                )} p-6 text-center`}
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/25 bg-black/30 text-white">
                  <Play className="ml-0.5 h-7 w-7" />
                </div>
                <span className="mt-3 text-xs font-semibold uppercase tracking-widest text-white/70">
                  {movie.genre}
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between p-6 md:col-span-8 md:p-8">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${
                    STATUS_BADGE_STYLES[movie.status] || STATUS_BADGE_STYLES.PLANNED
                  }`}
                >
                  {STATUS_LABELS[movie.status] || movie.status}
                </span>
                <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                  {movie.genre}
                </span>
                <span className="rounded-md bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-300">
                  {movie.releaseYear}
                </span>
                <RatingBadge rating={movie.rating} />
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB] sm:text-3xl">
                {movie.title}
              </h1>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
                {movie.director && (
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4 text-slate-400" />
                    Directed by <strong className="font-medium text-white">{movie.director}</strong>
                  </span>
                )}
                {runtime && (
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-slate-400" />
                    {runtime} ({movie.duration} min)
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-slate-400" />
                  Added {formatDate(movie.addedDate)}
                </span>
                {movie.watchedDate && (
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <Calendar className="h-4 w-4" />
                    Watched {formatDate(movie.watchedDate)}
                  </span>
                )}
              </div>

              <p className="text-sm leading-relaxed text-slate-300">
                {movie.description || 'No description provided for this title.'}
              </p>
            </div>

            {/* Watch status quick workflow */}
            <div className="mt-6 border-t border-slate-700/70 pt-5">
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Watch status
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {MOVIE_STATUSES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => handleQuickUpdate({ status: s.value })}
                    className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                      movie.status === s.value
                        ? 'bg-[#E50914] text-white shadow-sm'
                        : 'border border-slate-700 bg-[#101827] text-slate-300 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Personal Rating & Review Form */}
      <section className="rounded-2xl border border-slate-700/70 bg-[#243044] p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-[#F9FAFB]">Personal rating &amp; review</h2>
        <p className="mt-1 text-sm text-slate-400">
          Score this film from 1 to 10 and record your thoughts.
        </p>

        <form onSubmit={handleSaveRatingAndReview} className="mt-5 space-y-5">
          {saveError && <ErrorBanner message={saveError} />}
          {saveMessage && (
            <div
              role="status"
              className="rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-sm text-emerald-200"
            >
              {saveMessage}
            </div>
          )}

          <div>
            <span id="details-rating-label" className="mb-2 block text-xs font-medium text-slate-300">
              Rating (1–10)
            </span>
            <RatingSelector
              id="details-rating-label"
              value={rating}
              onChange={setRating}
            />
          </div>

          {movie.status === 'WATCHED' && (
            <div className="max-w-xs">
              <label htmlFor="details-watched-date" className="mb-1.5 block text-xs font-medium text-slate-300">
                Completion date
              </label>
              <input
                id="details-watched-date"
                type="date"
                value={watchedDate}
                onChange={(e) => setWatchedDate(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
              />
            </div>
          )}

          <div>
            <label htmlFor="details-review" className="mb-1.5 block text-xs font-medium text-slate-300">
              Personal review
            </label>
            <textarea
              id="details-review"
              rows={4}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Write your review here..."
              className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3.5 py-2.5 text-sm text-[#F9FAFB] placeholder-slate-500 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingReview}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C80812] disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              {savingReview ? 'Saving...' : 'Save rating & review'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
