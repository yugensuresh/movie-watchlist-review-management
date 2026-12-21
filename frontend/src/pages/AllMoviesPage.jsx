import { useCallback, useEffect, useMemo, useState } from 'react';
import { extractErrorMessage, fetchMovies } from '../api/moviesApi';
import EmptyState from '../components/EmptyState';
import ErrorBanner from '../components/ErrorBanner';
import LoadingState from '../components/LoadingState';
import MovieCard from '../components/MovieCard';
import SearchFilterBar from '../components/SearchFilterBar';

const INITIAL_FILTERS = {
  search: '',
  genre: 'ALL',
  year: 'ALL',
  status: 'ALL',
  minRating: 'ALL',
};

export default function AllMoviesPage({
  refreshTrigger,
  onOpenAddMovie,
  onEditMovie,
  onDeleteMovie,
  onToggleFavorite,
  onQuickStatusChange,
}) {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [sort, setSort] = useState('newest');
  const [movies, setMovies] = useState([]);
  const [allFacets, setAllFacets] = useState({ genres: [], years: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Load distinct genres and years across the collection
  const loadFacets = useCallback(async () => {
    try {
      const all = await fetchMovies();
      const genres = Array.from(new Set(all.map((m) => m.genre).filter(Boolean))).sort((a, b) =>
        a.localeCompare(b)
      );
      const years = Array.from(new Set(all.map((m) => m.releaseYear).filter(Boolean))).sort(
        (a, b) => b - a
      );
      setAllFacets({ genres, years });
    } catch {
      // Facet load errors are handled by main list fetch
    }
  }, []);

  const loadMovies = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const data = await fetchMovies({ ...filters, sort });
      setMovies(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load movies.'));
    } finally {
      setLoading(false);
    }
  }, [filters, sort]);

  useEffect(() => {
    loadFacets();
  }, [loadFacets, refreshTrigger]);

  useEffect(() => {
    loadMovies();
  }, [loadMovies, refreshTrigger]);

  const hasFilters = useMemo(
    () =>
      Boolean(
        filters.search ||
          filters.genre !== 'ALL' ||
          filters.year !== 'ALL' ||
          filters.status !== 'ALL' ||
          filters.minRating !== 'ALL'
      ),
    [filters]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#F9FAFB]">All movies</h1>
          <p className="mt-1 text-sm text-slate-400">
            Search and filter your complete movie collection.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-movies" className="text-xs font-medium text-slate-400">
            Sort by
          </label>
          <select
            id="sort-movies"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-slate-700 bg-[#243044] px-3 py-1.5 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none"
          >
            <option value="newest">Recently added</option>
            <option value="rating">Highest rated</option>
            <option value="year">Release year</option>
            <option value="title">Title (A–Z)</option>
          </select>
        </div>
      </div>

      <SearchFilterBar
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(INITIAL_FILTERS)}
        genres={allFacets.genres}
        years={allFacets.years}
      />

      <ErrorBanner message={error} onRetry={loadMovies} />

      {loading ? (
        <LoadingState count={6} />
      ) : movies.length === 0 ? (
        <EmptyState
          title={hasFilters ? 'No matching movies' : 'No movies in collection'}
          description={
            hasFilters
              ? 'Try adjusting your search term or active filters.'
              : 'Add your first movie to populate your collection.'
          }
          actionLabel={hasFilters ? 'Reset filters' : 'Add movie'}
          onAction={hasFilters ? () => setFilters(INITIAL_FILTERS) : onOpenAddMovie}
        />
      ) : (
        <>
          <p className="text-xs font-medium text-slate-400">
            Showing {movies.length} {movies.length === 1 ? 'movie' : 'movies'}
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
