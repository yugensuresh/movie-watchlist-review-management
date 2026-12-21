import { Film } from 'lucide-react';

export default function EmptyState({
  icon: Icon = Film,
  title = 'No movies found',
  description = 'Add a movie to start building your personal collection.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/80 bg-[#243044]/40 px-6 py-14 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#243044] text-slate-300 ring-1 ring-slate-700">
        <Icon className="h-7 w-7 text-[#E50914]" />
      </div>
      <h3 className="text-lg font-semibold text-[#F9FAFB]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-400">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#C80812]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
