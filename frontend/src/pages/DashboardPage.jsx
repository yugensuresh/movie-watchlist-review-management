import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, Film, Star } from 'lucide-react';
import { extractErrorMessage, fetchMovies, fetchStatistics } from '../api/moviesApi';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import LoadingState from '../components/LoadingState';
import MovieCard from '../components/MovieCard';
import StatCard from '../components/StatCard';

export default function DashboardPage({
  refreshTrigger,
  onOpenAddMovie,
  onEditMovie,
  onDeleteMovie,
  onToggleFavorite,
  onQuickStatusChange,
}) {
  const [stats, setStats] = useState(null);
  const [recentMovies, setRecentMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const [statsData, moviesData] = await Promise.all([
        fetchStatistics(),
        fetchMovies({ sort: 'newest' }),
      ]);
      setStats(statsData);
      setRecentMovies(moviesData.slice(0, 6));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, refreshTrigger]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB] sm:text-3xl">
          Your movie collection
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Overview of your personal watchlist, completed films, and ratings in Flames.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={loadDashboard} />

      {loading ? (
        <>
          <LoadingState count={4} variant="cards" />
          <LoadingState count={3} variant="grid" />
        </>
      ) : (
        <>
          {/* Summary Cards */}
          <section aria-label="Collection summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total movies"
              value={stats?.totalMovies ?? 0}
              subtitle={`${stats?.favoritesCount ?? 0} marked favorite`}
              icon={Film}
              accent="primary"
            />
            <StatCard
              label="Watched"
              value={stats?.watchedCount ?? 0}
              subtitle="Completed films"
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              label="Watchlist"
              value={stats?.watchlistCount ?? 0}
              subtitle={`${stats?.watchingCount ?? 0} watching • ${stats?.plannedCount ?? 0} planned`}
              icon={Bookmark}
              accent="default"
            />
            <StatCard
              label="Average rating"
              value={stats?.averageRating !== null && stats?.averageRating !== undefined ? `${stats.averageRating}/10` : '—'}
              subtitle={
                stats?.ratedCount
                  ? `Across ${stats.ratedCount} rated ${stats.ratedCount === 1 ? 'movie' : 'movies'}`
                  : 'No ratings recorded yet'
              }
              icon={Star}
              accent="rating"
            />
          </section>

          {/* Recently Added */}
          <section aria-label="Recently added movies" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-[#F9FAFB]">Recently added</h2>
              <Link
                to="/movies"
                className="text-sm font-medium text-[#E50914] transition hover:text-red-400"
              >
                View all movies →
              </Link>
            </div>

            {recentMovies.length === 0 ? (
              <EmptyState
                title="Your Flames collection is empty"
                description="Add your first movie to organize your watchlist, track watch history, and write reviews."
                actionLabel="Add your first movie"
                onAction={onOpenAddMovie}
              />
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {recentMovies.map((movie) => (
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
          </section>
        </>
      )}
    </div>
  );
}
