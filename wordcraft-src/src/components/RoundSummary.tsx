import { CheckCircle2, RotateCcw, ArrowLeft } from 'lucide-react';
import { Difficulty } from '../types';
import { formatDifficultyFr, formatSeconds } from '../utils/storage';

export interface SummaryLine {
  label: string;
  detail: string;
  correct: boolean;
}

interface RoundSummaryProps {
  gameTitle: string;
  difficulty: Difficulty | 'mixed';
  score: number;
  correct: number;
  total: number;
  xpEarned: number;
  elapsedSeconds?: number;
  movesCount?: number;
  lines: SummaryLine[];
  onPlayAgain: () => void;
  onBackToHub: () => void;
  isNewBest: boolean;
}

export function RoundSummary({
  gameTitle,
  difficulty,
  score,
  correct,
  total,
  xpEarned,
  elapsedSeconds,
  movesCount,
  lines,
  onPlayAgain,
  onBackToHub,
  isNewBest,
}: RoundSummaryProps) {
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const heading =
    accuracy >= 90
      ? 'Excellent travail.'
      : accuracy >= 70
        ? 'Belle partie.'
        : 'Bon entraînement — chaque erreur fait progresser.';

  return (
    <div className="mx-auto max-w-2xl animate-settle">
      <div className="rounded-xl border border-[#DDD5D4] bg-white p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#443E3E] mb-3">
          <span>{gameTitle}</span>
          <span aria-hidden="true">·</span>
          <span>{formatDifficultyFr(difficulty)}</span>
          {isNewBest && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#1F6335]">Nouveau record</span>
            </>
          )}
        </div>

        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A] text-balance">
          {heading}
        </h2>
        <p className="mt-2 text-[15px] text-[#443E3E]">
          Vous remportez{' '}
          <span className="font-mono font-semibold text-[#1D1A1A] tabular-nums">+{xpEarned} XP</span>{' '}
          avec{' '}
          <span className="font-mono font-semibold text-[#1D1A1A] tabular-nums">
            {correct} sur {total}
          </span>{' '}
          réussis du premier coup.
        </p>

        <div
          className={`mt-6 grid divide-x divide-[#DDD5D4] rounded-lg border border-[#DDD5D4] bg-[#F4F0EF] ${
            typeof elapsedSeconds === 'number' ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
          }`}
        >
          <div className="p-4">
            <div className="text-xs text-[#443E3E]">Score</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1D1A1A] tabular-nums">{score}</div>
          </div>
          {typeof elapsedSeconds === 'number' && (
            <div className="p-4">
              <div className="text-xs text-[#443E3E]">Chrono</div>
              <div className="mt-1 font-mono text-2xl font-semibold text-[#1D1A1A] tabular-nums">
                {formatSeconds(elapsedSeconds)}
              </div>
              {typeof movesCount === 'number' && (
                <div className="text-[11px] text-[#443E3E] font-mono tabular-nums">{movesCount} essais</div>
              )}
            </div>
          )}
          <div className="p-4">
            <div className="text-xs text-[#443E3E]">Précision</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1D1A1A] tabular-nums">{accuracy}%</div>
          </div>
          <div className="p-4">
            <div className="text-xs text-[#443E3E]">XP gagnés</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1F6335] tabular-nums">+{xpEarned}</div>
          </div>
        </div>

        {lines.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-[#1D1A1A] mb-3">Récapitulatif</h3>
            <ul className="divide-y divide-[#DDD5D4] border-t border-b border-[#DDD5D4]">
              {lines.map((line, idx) => (
                <li key={idx} className="flex items-start justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-[#1D1A1A]">{line.label}</div>
                    <div className="text-xs text-[#443E3E] mt-0.5">{line.detail}</div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 mt-0.5 ${
                      line.correct ? 'text-[#1F6335]' : 'text-[#BF1B33]'
                    }`}
                  >
                    {line.correct ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Juste
                      </>
                    ) : (
                      'À revoir'
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1D1A1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Rejouer
          </button>
          <button
            type="button"
            onClick={onBackToHub}
            className="inline-flex items-center gap-2 rounded-lg border border-[#DDD5D4] bg-white px-5 py-2.5 text-sm font-semibold text-[#1D1A1A] hover:bg-[#F4F0EF] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Tous les jeux
          </button>
        </div>
      </div>
    </div>
  );
}
