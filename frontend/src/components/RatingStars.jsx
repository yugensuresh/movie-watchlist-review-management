import { Star } from 'lucide-react';

export function RatingBadge({ rating }) {
  if (rating === null || rating === undefined) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-400">
        <Star className="h-3.5 w-3.5 text-slate-500" />
        Unrated
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FACC15]">
      <Star className="h-3.5 w-3.5 fill-[#FACC15] text-[#FACC15]" />
      {rating}/10
    </span>
  );
}

export function RatingSelector({ value, onChange, id = 'movie-rating' }) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-labelledby={id}>
        {Array.from({ length: 10 }, (_, index) => {
          const score = index + 1;
          const active = Number(value) === score;
          const filled = Number(value) >= score;
          return (
            <button
              key={score}
              type="button"
              onClick={() => onChange(active ? null : score)}
              aria-label={`Rate ${score} out of 10`}
              aria-pressed={active}
              className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                active
                  ? 'border-[#FACC15] bg-[#FACC15] text-slate-950 shadow-sm'
                  : filled
                    ? 'border-[#FACC15]/50 bg-[#FACC15]/15 text-[#FACC15] hover:bg-[#FACC15]/25'
                    : 'border-slate-700 bg-[#101827] text-slate-300 hover:border-slate-500 hover:text-white'
              }`}
            >
              {score}
            </button>
          );
        })}
        {value !== null && value !== undefined && value !== '' && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="ml-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-slate-800 hover:text-slate-200"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}
