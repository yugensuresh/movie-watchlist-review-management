import { useCallback, useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { extractErrorMessage, fetchMovies } from '../api/moviesApi';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import LoadingState from '../components/LoadingState';
import MovieCard from '../components/MovieCard';

export default function WatchlistPage({
  refreshTrigger,
  onOpenAddMovie,
  onEditMovie,
  onDeleteMovie,
  onToggleFavorite,
  onQuickStatusChange,
}) {
  const [movies, setMovies] = useState([]);
  const [activeTab, setActiveTab] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadWatchlist = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const statusParam = activeTab === 'ALL' ? 'WATCHLIST' : activeTab;
      const data = await fetchMovies({ status: statusParam, sort: 'newest' });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load watchlist.'));
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useEffect(() => {
    loadWatchlist();
  }, [loadWatchlist, refreshTrigger]);

  const watchingMovies = movies.filter((m) => m.status === 'WATCHING');
  const plannedMovies = movies.filter((m) => m.status === 'PLANNED');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">Watchlist</h1>
          <p className="mt-1 text-sm text-slate-400">
            Movies you are currently watching or planning to watch next.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-slate-700 bg-[#243044] p-1">
          {[
            { value: 'ALL', label: 'All queued' },
            { value: 'WATCHING', label: 'Watching' },
            { value: 'PLANNED', label: 'Planned' },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.value
                  ? 'bg-[#E50914] text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <ErrorBanner message={error} onRetry={loadWatchlist} />

      {loading ? (
        <LoadingState count={6} />
      ) : movies.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="Your watchlist is empty"
          description="Add a movie with status Planned or Watching to track what you want to watch next."
          actionLabel="Add to watchlist"
          onAction={onOpenAddMovie}
        />
      ) : activeTab === 'ALL' ? (
        <div className="space-y-8">
          {watchingMovies.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-amber-300">
                Currently watching ({watchingMovies.length})
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {watchingMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onToggleFavorite={onToggleFavorite}
                    onEdit={onEditMovie}
                    onDelete={onDeleteMovie}
                    onQuickStatusChange={onQuickStatusChange}
                  />
                ))}
              </div>
            </section>
          )}

          {plannedMovies.length > 0 && (
            <section className="space-y-4">
              <h2 className="text-base font-semibold text-sky-300">
                Planned ({plannedMovies.length})
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {plannedMovies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    movie={movie}
                    onToggleFavorite={onToggleFavorite}
                    onEdit={onEditMovie}
                    onDelete={onDeleteMovie}
                    onQuickStatusChange={onQuickStatusChange}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {movies.map((movie) => (
            <MovieCard
              key={movie.id}
              movie={movie}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEditMovie}
              onDelete={onDeleteMovie}
              onQuickStatusChange={onQuickStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
