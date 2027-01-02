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
    <header className="sticky top-0 z-30 border-b border-[#E2E6EC] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-3.5 md:gap-8 md:px-6">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('hub')}
          className="font-display text-2xl font-semibold tracking-tight text-[#111827] hover:text-[#2563EB] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Wordcraft
        </button>

        {/* Zone 2: 4 clean single-line text navigation links */}
        <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = currentNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-[#111827]' : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-[#2563EB]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <button
          type="button"
          onClick={onQuickRound}
          className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 cursor-pointer"
        >
          Partie rapide
        </button>
      </div>

      {/* Compact single-row mobile nav */}
      <nav
        aria-label="Navigation mobile"
        className="flex md:hidden items-center justify-between border-t border-[#E2E6EC] px-4 py-2 overflow-x-auto gap-4"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = currentNav === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`py-1 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'text-[#2563EB] border-b-2 border-[#2563EB]'
                  : 'text-[#4B5563]'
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
