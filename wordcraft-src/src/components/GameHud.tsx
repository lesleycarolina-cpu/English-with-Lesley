import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { Ladybird } from './Ladybird';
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
    <div className="mb-5 rounded-xl bg-white px-5 pt-4 pb-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-3">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5D4] bg-white px-3 py-1.5 text-sm font-medium text-[#3A3434] hover:bg-[#F4F0EF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Quitter
          </button>
          <span className="text-sm font-semibold text-[#1D1A1A] truncate">{title}</span>
        </div>

        <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-sm">
          <span className="font-mono tabular-nums text-[#443E3E] whitespace-nowrap">
            {Math.min(currentIndex + (elapsedSeconds !== undefined ? 0 : 1), totalItems)}/{totalItems}
          </span>
          {extraStatLabel && (
            <span className="font-mono tabular-nums text-[#443E3E] whitespace-nowrap">
              {extraStatLabel}
            </span>
          )}
          {typeof timerSeconds === 'number' && (
            <span
              className={`font-mono tabular-nums font-medium whitespace-nowrap ${
                timerSeconds <= 10 ? 'text-[#BF1B33]' : 'text-[#1D1A1A]'
              }`}
            >
              {timerSeconds}s restantes
            </span>
          )}
          {typeof elapsedSeconds === 'number' && (
            <span className="font-mono tabular-nums font-medium text-[#1D1A1A] whitespace-nowrap">
              {formatSeconds(elapsedSeconds)}
            </span>
          )}
          <span className="font-mono tabular-nums font-semibold text-[#1D1A1A] whitespace-nowrap">
            {score} pts
          </span>
          {combo >= 2 && (
            <span className="font-mono tabular-nums font-semibold text-[#1F6335] whitespace-nowrap">
              Série x{combo}
            </span>
          )}
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Couper les sons' : 'Activer les sons'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD5D4] bg-white text-[#443E3E] hover:text-[#1D1A1A] hover:bg-[#F4F0EF] transition-colors shrink-0 cursor-pointer"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* The ladybird walks along the stem as the round advances */}
      <div className="relative mt-7 mr-11 h-2.5">
        <div className="absolute inset-0 -right-11 rounded-full bg-[#DDD5D4]" />
        <div
          className="absolute inset-0 -right-11 origin-left rounded-full bg-[#3E9B4F] transition-transform duration-700"
          style={{ transform: `scaleX(${progressPct / 100})` }}
        />
        <div className="walker hop absolute bottom-0 w-11" style={{ left: `${progressPct}%` }}>
          <Ladybird key={currentIndex} className="block w-full" />
        </div>
      </div>
    </div>
  );
}
