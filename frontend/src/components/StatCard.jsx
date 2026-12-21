export default function StatCard({ label, value, subtitle, icon: Icon, accent = 'default' }) {
  const accentStyles = {
    default: 'text-slate-300 bg-slate-800/80',
    primary: 'text-[#E50914] bg-[#E50914]/15',
    rating: 'text-[#FACC15] bg-[#FACC15]/15',
    emerald: 'text-emerald-400 bg-emerald-500/15',
  };

  return (
    <div className="rounded-xl border border-slate-700/60 bg-[#243044] p-5 shadow-sm transition hover:border-slate-600">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-[#F9FAFB]">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`rounded-lg p-2.5 ${accentStyles[accent] || accentStyles.default}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
