export const MOVIE_STATUSES = [
  { value: 'PLANNED', label: 'Planned' },
  { value: 'WATCHING', label: 'Watching' },
  { value: 'WATCHED', label: 'Watched' },
];

export const STATUS_BADGE_STYLES = {
  PLANNED: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  WATCHING: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  WATCHED: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
};

export const STATUS_LABELS = {
  PLANNED: 'Planned',
  WATCHING: 'Watching',
  WATCHED: 'Watched',
};

export const COMMON_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Fantasy',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Thriller',
];

export const GENRE_GRADIENTS = {
  'sci-fi': 'from-sky-950 via-slate-900 to-indigo-950',
  thriller: 'from-rose-950 via-slate-900 to-zinc-950',
  adventure: 'from-emerald-950 via-slate-900 to-teal-950',
  drama: 'from-purple-950 via-slate-900 to-indigo-950',
  mystery: 'from-indigo-950 via-slate-900 to-slate-950',
  action: 'from-red-950 via-slate-900 to-orange-950',
  comedy: 'from-amber-950 via-slate-900 to-stone-950',
  horror: 'from-zinc-950 via-red-950 to-black',
};

export function getGenreGradient(genre = '') {
  return GENRE_GRADIENTS[genre.trim().toLowerCase()] || 'from-slate-800 via-[#243044] to-slate-950';
}

export function formatRuntime(minutes) {
  if (!minutes || typeof minutes !== 'number') return null;
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs === 0) return `${mins}m`;
  if (mins === 0) return `${hrs}h`;
  return `${hrs}h ${mins}m`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const normalized = dateString.length === 10 ? `${dateString}T00:00:00` : dateString;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dateString;
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
