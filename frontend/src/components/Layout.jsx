import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  BarChart3,
  Bookmark,
  CheckCircle2,
  Film,
  Flame,
  Heart,
  LayoutDashboard,
  Menu,
  Plus,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/movies', label: 'All movies', icon: Film },
  { to: '/watchlist', label: 'Watchlist', icon: Bookmark },
  { to: '/watched', label: 'Watched', icon: CheckCircle2 },
  { to: '/favorites', label: 'Favorites', icon: Heart },
  { to: '/statistics', label: 'Statistics', icon: BarChart3 },
];

export default function Layout({ children, onOpenAddMovie }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderNavLinks = (onNavigate) => (
    <nav aria-label="Primary navigation" className="space-y-1 px-3">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-[#E50914]/15 text-[#E50914] ring-1 ring-[#E50914]/30'
                : 'text-slate-300 hover:bg-[#243044]/70 hover:text-[#F9FAFB]'
            }`
          }
        >
          <Icon className="h-4 w-4 shrink-0" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#101827] text-[#F9FAFB]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-800/90 bg-[#0d1421] lg:flex">
        <div className="flex h-16 items-center gap-3 border-b border-slate-800/90 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E50914] text-white shadow-md shadow-[#E50914]/25">
            <Flame className="h-5 w-5" />
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-[#F9FAFB]">Flames</span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-slate-400">
              Movie Watchlist
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-5">{renderNavLinks()}</div>

        <div className="border-t border-slate-800/90 p-4 text-xs text-slate-500">
          Personal collection &amp; reviews
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-50 flex w-64 flex-col border-r border-slate-800 bg-[#0d1421]">
            <div className="flex h-16 items-center justify-between border-b border-slate-800 px-5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E50914] text-white">
                  <Flame className="h-4 w-4" />
                </div>
                <span className="text-base font-bold text-[#F9FAFB]">Flames</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto py-5">
              {renderNavLinks(() => setMobileMenuOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-h-screen flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800/90 bg-[#101827]/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg border border-slate-700 bg-[#243044] p-2 text-slate-200 hover:bg-slate-700 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 lg:hidden">
              <Flame className="h-5 w-5 text-[#E50914]" />
              <span className="text-base font-bold tracking-tight">Flames</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAddMovie}
            className="inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#C80812]"
          >
            <Plus className="h-4 w-4" />
            Add movie
          </button>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-8 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
