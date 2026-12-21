import { VALID_STATUSES } from './validation.js';

export function calculateStatistics(movies) {
  const totalMovies = movies.length;
  const plannedMovies = movies.filter((m) => m.status === 'PLANNED');
  const watchingMovies = movies.filter((m) => m.status === 'WATCHING');
  const watchedMovies = movies.filter((m) => m.status === 'WATCHED');
  const favoritesCount = movies.filter((m) => m.isFavorite).length;

  const ratedMovies = movies.filter((m) => typeof m.rating === 'number' && m.rating >= 1 && m.rating <= 10);
  const averageRating =
    ratedMovies.length > 0
      ? Number((ratedMovies.reduce((sum, m) => sum + m.rating, 0) / ratedMovies.length).toFixed(1))
      : null;

  const totalWatchTimeMinutes = watchedMovies.reduce(
    (sum, m) => sum + (typeof m.duration === 'number' && m.duration > 0 ? m.duration : 0),
    0
  );

  // Genre distribution
  const genreMap = new Map();
  for (const movie of movies) {
    const genre = (movie.genre || 'Uncategorized').trim();
    const existing = genreMap.get(genre) || { genre, count: 0, watchedCount: 0 };
    existing.count += 1;
    if (movie.status === 'WATCHED') {
      existing.watchedCount += 1;
    }
    genreMap.set(genre, existing);
  }
  const genreDistribution = Array.from(genreMap.values()).sort((a, b) => b.count - a.count);

  // Status breakdown
  const statusBreakdown = VALID_STATUSES.map((status) => ({
    status,
    count: movies.filter((m) => m.status === status).length,
  }));

  // Rating distribution (1-10)
  const ratingDistribution = Array.from({ length: 10 }, (_, idx) => {
    const rating = idx + 1;
    return {
      rating,
      label: `${rating}`,
      count: ratedMovies.filter((m) => m.rating === rating).length,
    };
  });

  // Viewing activity by month (YYYY-MM) from watchedDate
  const activityMap = new Map();
  for (const movie of watchedMovies) {
    if (!movie.watchedDate || typeof movie.watchedDate !== 'string') continue;
    const month = movie.watchedDate.slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(month)) continue;
    const entry = activityMap.get(month) || { month, count: 0, watchTimeMinutes: 0 };
    entry.count += 1;
    entry.watchTimeMinutes += typeof movie.duration === 'number' && movie.duration > 0 ? movie.duration : 0;
    activityMap.set(month, entry);
  }
  const viewingActivity = Array.from(activityMap.values()).sort((a, b) =>
    a.month.localeCompare(b.month)
  );

  return {
    totalMovies,
    plannedCount: plannedMovies.length,
    watchingCount: watchingMovies.length,
    watchedCount: watchedMovies.length,
    watchlistCount: plannedMovies.length + watchingMovies.length,
    favoritesCount,
    ratedCount: ratedMovies.length,
    averageRating,
    totalWatchTimeMinutes,
    genreDistribution,
    statusBreakdown,
    ratingDistribution,
    viewingActivity,
  };
}
