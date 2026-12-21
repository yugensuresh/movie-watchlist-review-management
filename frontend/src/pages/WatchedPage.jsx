import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { extractErrorMessage, fetchMovies } from '../api/moviesApi';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import LoadingState from '../components/LoadingState';
import MovieCard from '../components/MovieCard';

export default function WatchedPage({
  refreshTrigger,
  onOpenAddMovie,
  onEditMovie,
  onDeleteMovie,
  onToggleFavorite,
}) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWatched = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchMovies({ status: 'WATCHED', sort: 'watchedDate' });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load watched history.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWatched();
  }, [loadWatched, refreshTrigger]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">Watched &amp; History</h1>
        <p className="mt-1 text-sm text-slate-400">
          Completed films ordered by completion date, with your ratings and reviews.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={loadWatched} />

      {loading ? (
        <LoadingState count={6} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="No watched movies yet"
          description="Mark a movie as Watched to record its completion date and build your watch history."
          actionLabel="Add watched movie"
          onAction={onOpenAddMovie}
        />
      ) : (
        <>
          <p className="text-xs font-medium text-slate-400">
            {movies.length} completed {movies.length === 1 ? 'movie' : 'movies'}
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onToggleFavorite={onToggleFavorite}
                onEdit={onEditMovie}
                onDelete={onDeleteMovie}
                showWatchedDate
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
