import { useCallback, useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2, Clock, Film, Star } from 'lucide-react';
import { extractErrorMessage, fetchStatistics } from '../api/moviesApi';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import LoadingState from '../components/LoadingState';
import StatCard from '../components/StatCard';
import { STATUS_LABELS, formatRuntime } from '../constants/movieConstants';

const STATUS_COLORS = {
  PLANNED: '#38BDF8',
  WATCHING: '#FACC15',
  WATCHED: '#34D399',
};

const TOOLTIP_STYLE = {
  backgroundColor: '#101827',
  border: '1px solid #334155',
  borderRadius: '0.75rem',
  color: '#F9FAFB',
  fontSize: '12px',
};

export default function StatisticsPage({ refreshTrigger, onOpenAddMovie }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchStatistics();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load viewing statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats, refreshTrigger]);

  const watchTimeFormatted =
    stats?.totalWatchTimeMinutes > 0
      ? formatRuntime(stats.totalWatchTimeMinutes)
      : '0m';

  const statusChartData = (stats?.statusBreakdown || [])
    .filter((item) => item.count > 0)
    .map((item) => ({
      ...item,
      name: STATUS_LABELS[item.status] || item.status,
      color: STATUS_COLORS[item.status] || '#E50914',
    }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">Statistics</h1>
        <p className="mt-1 text-sm text-slate-400">
          Insights across your genres, viewing activity, ratings, and total watch time.
        </p>
      </div>

      <ErrorBanner message={error} onRetry={loadStats} />

      {loading ? (
        <LoadingState count={4} variant="cards" />
      ) : !stats || stats.totalMovies === 0 ? (
        <EmptyState
          title="No statistics available yet"
          description="Add movies and mark titles as watched to unlock genre, rating, and watch-time insights."
          actionLabel="Add movie"
          onAction={onOpenAddMovie}
        />
      ) : (
        <>
          {/* KPI Summary */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total watch time"
              value={watchTimeFormatted}
              subtitle={`${stats.totalWatchTimeMinutes} minutes watched`}
              icon={Clock}
              accent="primary"
            />
            <StatCard
              label="Watched movies"
              value={stats.watchedCount}
              subtitle={`Out of ${stats.totalMovies} total movies`}
              icon={CheckCircle2}
              accent="emerald"
            />
            <StatCard
              label="Average rating"
              value={stats.averageRating !== null ? `${stats.averageRating}/10` : '—'}
              subtitle={`${stats.ratedCount} rated titles`}
              icon={Star}
              accent="rating"
            />
            <StatCard
              label="Collection size"
              value={stats.totalMovies}
              subtitle={`${stats.favoritesCount} favorites`}
              icon={Film}
              accent="default"
            />
          </section>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Genre Distribution */}
            <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 sm:p-6">
              <h2 className="text-base font-semibold text-[#F9FAFB]">Genre distribution</h2>
              <p className="mt-0.5 text-xs text-slate-400">Total titles vs watched per genre</p>
              <div className="mt-5 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.genreDistribution}
                    margin={{ top: 10, right: 16, left: -12, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="genre" stroke="#94A3B8" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="count" name="Total" fill="#E50914" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="watchedCount" name="Watched" fill="#34D399" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Viewing Activity Over Time */}
            <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 sm:p-6">
              <h2 className="text-base font-semibold text-[#F9FAFB]">Viewing activity</h2>
              <p className="mt-0.5 text-xs text-slate-400">Completed movies by month</p>
              {stats.viewingActivity.length === 0 ? (
                <div className="flex h-72 items-center justify-center text-sm text-slate-400">
                  Mark movies as watched with completion dates to track monthly activity.
                </div>
              ) : (
                <div className="mt-5 h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={stats.viewingActivity}
                      margin={{ top: 10, right: 16, left: -12, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="month" stroke="#94A3B8" fontSize={12} />
                      <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                      <Tooltip contentStyle={TOOLTIP_STYLE} />
                      <Bar dataKey="count" name="Movies watched" fill="#38BDF8" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>

            {/* Rating Distribution */}
            <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 sm:p-6">
              <h2 className="text-base font-semibold text-[#F9FAFB]">Rating distribution</h2>
              <p className="mt-0.5 text-xs text-slate-400">Frequency of personal scores (1–10)</p>
              <div className="mt-5 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.ratingDistribution}
                    margin={{ top: 10, right: 16, left: -12, bottom: 10 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="#94A3B8" fontSize={12} />
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Bar dataKey="count" name="Movies" fill="#FACC15" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Status Breakdown */}
            <section className="rounded-2xl border border-slate-700/60 bg-[#243044] p-5 sm:p-6">
              <h2 className="text-base font-semibold text-[#F9FAFB]">Watch status breakdown</h2>
              <p className="mt-0.5 text-xs text-slate-400">Planned vs Watching vs Watched</p>
              <div className="mt-5 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      dataKey="count"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      {statusChartData.map((entry) => (
                        <Cell key={entry.status} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={TOOLTIP_STYLE} />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
