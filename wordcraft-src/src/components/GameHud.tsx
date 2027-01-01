import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { formatSeconds } from '../utils/storage';

interface GameHudProps {
  title: string;
  currentIndex: number;
  totalItems: number;
  score: number;
  combo: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  timerSeconds?: number | null;
  elapsedSeconds?: number | null;
  extraStatLabel?: string;
}

export function GameHud({
  title,
  currentIndex,
  totalItems,
  score,
  combo,
  soundEnabled,
  onToggleSound,
  onExit,
  timerSeconds,
  elapsedSeconds,
  extraStatLabel,
}: GameHudProps) {
  const progressPct =
    totalItems > 0 ? Math.min(100, Math.round(((currentIndex + (elapsedSeconds !== undefined ? 0 : 1)) / totalItems) * 100)) : 0;

  return (
    <div className="mb-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3 py-1.5 text-sm font-medium text-[#374151] hover:bg-[#EFF1F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quitter
          </button>
          <span className="text-sm font-semibold text-[#111827] truncate">{title}</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-sm">
          <span className="font-mono tabular-nums text-[#4B5563] whitespace-nowrap">
            {Math.min(currentIndex + (elapsedSeconds !== undefined ? 0 : 1), totalItems)}/{totalItems}
          </span>
          {extraStatLabel && (
            <span className="font-mono tabular-nums text-[#4B5563] whitespace-nowrap">
              {extraStatLabel}
            </span>
          )}
          {typeof timerSeconds === 'number' && (
            <span
              className={`font-mono tabular-nums font-medium whitespace-nowrap ${
                timerSeconds <= 10 ? 'text-[#DC2626]' : 'text-[#111827]'
              }`}
            >
              {timerSeconds}s restantes
            </span>
          )}
          {typeof elapsedSeconds === 'number' && (
            <span className="font-mono tabular-nums font-medium text-[#111827] whitespace-nowrap">
              {formatSeconds(elapsedSeconds)}
            </span>
          )}
          <span className="font-mono tabular-nums font-semibold text-[#111827] whitespace-nowrap">
            {score} pts
          </span>
          {combo >= 2 && (
            <span className="font-mono tabular-nums font-semibold text-[#059669] whitespace-nowrap">
              Série x{combo}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Couper les sons' : 'Activer les sons'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E6EC] bg-white text-[#4B5563] hover:text-[#111827] hover:bg-[#EFF1F5] transition-colors shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E2E6EC]">
        <div
          className="h-full bg-[#2563EB] transition-transform duration-300 origin-left"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
      </div>
    </div>
  );
}
