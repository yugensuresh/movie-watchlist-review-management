import { useCallback, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { extractErrorMessage, fetchMovies } from '../api/moviesApi';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import LoadingState from '../components/LoadingState';
import MovieCard from '../components/MovieCard';

export default function FavoritesPage({
  refreshTrigger,
  onOpenAddMovie,
  onEditMovie,
  onDeleteMovie,
  onToggleFavorite,
  onQuickStatusChange,
}) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchMovies({ isFavorite: 'true', sort: 'rating' });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load favorite movies.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
  }, [loadFavorites, refreshTrigger]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">Favorites</h1>
        <p className="mt-1 text-sm text-slate-400">
          Your top-loved films curated in one place.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={loadFavorites} />

      {loading ? (
        <LoadingState count={6} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="No favorite movies yet"
          description="Click the heart icon on any movie card or details page to bookmark it as a favorite."
          actionLabel="Add a movie"
          onAction={onOpenAddMovie}
        />
      ) : (
        <>
          <p className="text-xs font-medium text-slate-400">
            {movies.length} favorite {movies.length === 1 ? 'movie' : 'movies'}
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {movies.map((movie) => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onToggleFavorite={onToggleFavorite}
                onEdit={onEditMovie}
                onDelete={onDeleteMovie}
                onQuickStatusChange={onQuickStatusChange}
                showWatchedDate={movie.status === 'WATCHED'}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
