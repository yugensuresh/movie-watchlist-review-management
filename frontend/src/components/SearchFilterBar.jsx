import { Search, X } from 'lucide-react';
import { MOVIE_STATUSES } from '../constants/movieConstants';

export default function SearchFilterBar({
  filters,
  onChange,
  onReset,
  genres = [],
  years = [],
  showStatusFilter = true,
}) {
  const hasActiveFilters = Boolean(
    filters.search ||
      (filters.genre && filters.genre !== 'ALL') ||
      (filters.year && filters.year !== 'ALL') ||
      (showStatusFilter && filters.status && filters.status !== 'ALL') ||
      (filters.minRating && filters.minRating !== 'ALL')
  );

  return (
    <div className="rounded-xl border border-slate-700/60 bg-[#243044] p-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12">
        {/* Search by title */}
        <div className="relative lg:col-span-4">
          <label htmlFor="movie-search" className="sr-only">
            Search movies by title
          </label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="movie-search"
            type="text"
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search by movie title..."
            className="w-full rounded-lg border border-slate-700 bg-[#101827] py-2 pl-9 pr-3 text-sm text-[#F9FAFB] placeholder-slate-400 focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          />
        </div>

        {/* Genre filter */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-genre" className="sr-only">
            Filter by genre
          </label>
          <select
            id="filter-genre"
            value={filters.genre}
            onChange={(e) => onChange({ ...filters, genre: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          >
            <option value="ALL">All genres</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
        </div>

        {/* Year filter */}
        <div className="lg:col-span-2">
          <label htmlFor="filter-year" className="sr-only">
            Filter by release year
          </label>
          <select
            id="filter-year"
            value={filters.year}
            onChange={(e) => onChange({ ...filters, year: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          >
            <option value="ALL">All years</option>
            {years.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
        </div>

        {/* Status filter */}
        {showStatusFilter && (
          <div className="lg:col-span-2">
            <label htmlFor="filter-status" className="sr-only">
              Filter by status
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) => onChange({ ...filters, status: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
            >
              <option value="ALL">All statuses</option>
              {MOVIE_STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Rating filter */}
        <div className={showStatusFilter ? 'lg:col-span-2' : 'lg:col-span-4'}>
          <label htmlFor="filter-rating" className="sr-only">
            Filter by minimum rating
          </label>
          <select
            id="filter-rating"
            value={filters.minRating}
            onChange={(e) => onChange({ ...filters, minRating: e.target.value })}
            className="w-full rounded-lg border border-slate-700 bg-[#101827] px-3 py-2 text-sm text-[#F9FAFB] focus:border-[#E50914] focus:outline-none focus:ring-1 focus:ring-[#E50914]"
          >
            <option value="ALL">Any rating</option>
            <option value="9">9+ Stars</option>
            <option value="8">8+ Stars</option>
            <option value="7">7+ Stars</option>
            <option value="6">6+ Stars</option>
            <option value="5">5+ Stars</option>
          </select>
        </div>
      </div>

      {hasActiveFilters && (
        <div className="mt-3 flex items-center justify-end border-t border-slate-700/60 pt-3">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-300 transition hover:bg-slate-700 hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
