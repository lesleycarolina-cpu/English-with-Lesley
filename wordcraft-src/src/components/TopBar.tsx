import { AppView } from '../types';

interface TopBarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onQuickRound: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'hub', label: 'Jouer' },
  { id: 'guide', label: 'Guide' },
  { id: 'words', label: 'Lexique' },
  { id: 'progress', label: 'Progrès' },
];

export function TopBar({ activeView, onNavigate, onQuickRound }: TopBarProps) {
  const currentNav = activeView === 'game' ? 'hub' : activeView;

  return (
    <header className="sticky top-0 z-30 bg-[#4CCFC0]">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3.5 md:gap-8 md:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('hub')}
          className="font-display text-2xl font-semibold tracking-tight text-[#1D1A1A] hover:opacity-70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Wordcraft
        </button>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = currentNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'bg-white text-[#1D1A1A]' : 'text-[#1D1A1A] hover:bg-white/40'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onQuickRound}
          className="rounded-lg bg-[#1D1A1A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3A3434] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          Partie rapide
        </button>
      </div>

      {/* Compact single-row mobile nav */}
      <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center justify-between px-3 pb-2 overflow-x-auto gap-1"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = currentNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`min-h-11 rounded-full px-3.5 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-white text-[#1D1A1A]'
                  : 'text-[#1D1A1A]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
