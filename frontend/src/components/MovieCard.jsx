import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Heart, Pencil, Play, Trash2 } from 'lucide-react';
import {
  STATUS_BADGE_STYLES,
  STATUS_LABELS,
  formatDate,
  formatRuntime,
  getGenreGradient,
} from '../constants/movieConstants';
import { RatingBadge } from './RatingStars';

export default function MovieCard({
  movie,
  onToggleFavorite,
  onEdit,
  onDelete,
  onQuickStatusChange,
  showWatchedDate = false,
}) {
  const [imgError, setImgError] = useState(false);
  const showPosterImage = Boolean(movie.posterUrl && !imgError);
  const runtime = formatRuntime(movie.duration);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-700/60 bg-[#243044] shadow-sm transition hover:-translate-y-0.5 hover:border-slate-500/80 hover:shadow-lg">
      {/* Poster / Artwork */}
      <Link
        to={`/movies/${movie.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-[#101827]"
      >
        {showPosterImage ? (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br ${getGenreGradient(
              movie.genre
            )} p-4 text-center`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/25 bg-black/25 text-white/90 transition group-hover:scale-110 group-hover:border-[#E50914] group-hover:bg-[#E50914]/25">
              <Play className="ml-0.5 h-5 w-5" />
            </div>
            <span className="mt-2.5 text-[11px] font-semibold uppercase tracking-widest text-white/60">
              {movie.genre}
            </span>
          </div>
        )}

        {/* Top badges */}
        <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur-sm ${
              STATUS_BADGE_STYLES[movie.status] || STATUS_BADGE_STYLES.PLANNED
            }`}
          >
            {STATUS_LABELS[movie.status] || movie.status}
          </span>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <Link
              to={`/movies/${movie.id}`}
              className="block truncate text-base font-semibold text-[#F9FAFB] transition hover:text-[#E50914]"
              title={movie.title}
            >
              {movie.title}
            </Link>
            <p className="mt-0.5 truncate text-xs text-slate-400">
              {movie.genre} • {movie.releaseYear}
            </p>
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(movie)}
              aria-label={
                movie.isFavorite
                  ? `Remove ${movie.title} from favorites`
                  : `Add ${movie.title} to favorites`
              }
              aria-pressed={Boolean(movie.isFavorite)}
              className={`shrink-0 rounded-lg p-1.5 transition ${
                movie.isFavorite
                  ? 'bg-[#E50914]/15 text-[#E50914] hover:bg-[#E50914]/25'
                  : 'text-slate-400 hover:bg-slate-700/70 hover:text-white'
              }`}
            >
              <Heart className={`h-4 w-4 ${movie.isFavorite ? 'fill-[#E50914]' : ''}`} />
            </button>
          )}
        </div>

        {/* Metadata row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <RatingBadge rating={movie.rating} />
          {runtime && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {runtime}
            </span>
          )}
        </div>

        {showWatchedDate && movie.watchedDate && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-300/90">
            <Calendar className="h-3.5 w-3.5" />
            <span>Watched {formatDate(movie.watchedDate)}</span>
          </div>
        )}

        {movie.review && (
          <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-slate-300/90">
            “{movie.review}”
          </p>
        )}

        {/* Footer Actions */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-700/60 pt-3 mt-4">
          {onQuickStatusChange && movie.status !== 'WATCHED' ? (
            <button
              type="button"
              onClick={() =>
                onQuickStatusChange(movie, movie.status === 'PLANNED' ? 'WATCHING' : 'WATCHED')
              }
              className="rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:bg-[#E50914] hover:text-white"
            >
              {movie.status === 'PLANNED' ? 'Start watching' : 'Mark watched'}
            </button>
          ) : (
            <Link
              to={`/movies/${movie.id}`}
              className="text-xs font-medium text-slate-300 transition hover:text-white"
            >
              View details →
            </Link>
          )}

          <div className="flex items-center gap-1">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(movie)}
                aria-label={`Edit ${movie.title}`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-700 hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(movie)}
                aria-label={`Delete ${movie.title}`}
                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-950/60 hover:text-[#E50914]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
