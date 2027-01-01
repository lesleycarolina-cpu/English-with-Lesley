import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ProgressData } from '../types';
import { GAME_CATALOG, QUICK_ROUND_META } from '../data/gameCatalog';
import { GRAMMAR_RULES } from '../data/grammarData';
import {
  formatDifficultyFr,
  formatSeconds,
  getOverallAccuracy,
  getRankInfo,
} from '../utils/storage';

interface ProgressViewProps {
  progress: ProgressData;
  onReset: () => void;
}

export function ProgressView({ progress, onReset }: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const rank = getRankInfo(progress.xp);
  const accuracy = getOverallAccuracy(progress);
  const allGames = [...GAME_CATALOG, QUICK_ROUND_META];

  const trackedRules = GRAMMAR_RULES.map((rule) => {
    const stat = progress.ruleHits[rule.id];
    return {
      rule,
      correct: stat?.correct ?? 0,
      total: stat?.total ?? 0,
      pct: stat && stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : null,
    };
  }).filter((item) => item.total > 0);

  return (
    <div className="animate-settle">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E6EC] pb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827]">
            Progrès
          </h1>
          <p className="mt-2 text-[15px] text-[#4B5563]">
            Vos scores, séries et mots sauvegardés sont enregistrés localement dans ce navigateur.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E2E6EC] bg-white px-3.5 py-2 text-xs font-medium text-[#4B5563] hover:text-[#DC2626] hover:border-[#DC2626]/40 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Réinitialiser
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6B7280]">Effacer les données locales ?</span>
            <button
              type="button"
              onClick={() => {
                onReset();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#B91C1C] cursor-pointer"
            >
              Confirmer
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-[#E2E6EC] bg-white px-3 py-1.5 text-xs font-medium text-[#4B5563] cursor-pointer"
            >
              Annuler
            </button>
          </div>
        )}
      </div>

      {/* Rank Card + Key Totals */}
      <section className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-[#E2E6EC] bg-white p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-xs text-[#6B7280]">Niveau actuel · Niv. {rank.level}</div>
              <div className="mt-1 font-display text-3xl font-semibold text-[#111827]">
                {rank.title}
              </div>
            </div>
            <div className="font-mono text-sm tabular-nums text-[#4B5563]">
              {progress.xp} / {rank.nextMax} XP
            </div>
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#EFF1F5]">
            <div
              className="h-full bg-[#2563EB] origin-left transition-transform duration-300"
              style={{ transform: `scaleX(${Math.max(0.02, rank.progressPct / 100)})` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-[#6B7280]">
            {rank.nextMax - progress.xp > 0
              ? `Encore ${rank.nextMax - progress.xp} XP avant le niveau suivant.`
              : 'Rang maximal atteint. Gardez votre série active !'}
          </p>
        </div>

        <div className="rounded-xl border border-[#E2E6EC] bg-white p-6 grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-[#6B7280]">Précision</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#111827] tabular-nums">
              {accuracy.total > 0 ? `${accuracy.pct}%` : '—'}
            </div>
            <div className="text-xs text-[#6B7280] tabular-nums">
              {accuracy.correct}/{accuracy.total} justes
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B7280]">Série</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#111827] tabular-nums">
              {progress.currentStreak}j
            </div>
            <div className="text-xs text-[#6B7280] tabular-nums">
              Record {progress.bestStreak}j
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B7280]">Mots sauvés</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#111827] tabular-nums">
              {progress.savedWordIds.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6B7280]">Maîtrisés</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#059669] tabular-nums">
              {progress.masteredWordIds.length}
            </div>
          </div>
        </div>
      </section>

      {/* Per-Game Table */}
      <section className="mt-8 rounded-xl border border-[#E2E6EC] bg-white overflow-hidden">
        <div className="border-b border-[#E2E6EC] px-6 py-4">
          <h2 className="font-display text-xl font-semibold text-[#111827]">Records par jeu</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E6EC] text-xs font-medium text-[#6B7280]">
                <th className="px-6 py-3">Jeu</th>
                <th className="px-6 py-3 text-right">Parties</th>
                <th className="px-6 py-3 text-right">Meilleur score</th>
                <th className="px-6 py-3 text-right">Meilleur temps</th>
                <th className="px-6 py-3 text-right">Précision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E6EC]">
              {allGames.map((g) => {
                const st = progress.games[g.id];
                const pct =
                  st && st.totalAnswers > 0
                    ? `${Math.round((st.correctAnswers / st.totalAnswers) * 100)}%`
                    : '—';
                return (
                  <tr key={g.id} className="hover:bg-[#F6F7F9]">
                    <td className="px-6 py-3.5 font-medium text-[#111827]">{g.title}</td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums text-[#4B5563]">
                      {st?.roundsPlayed ?? 0}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums text-[#111827] font-semibold">
                      {st?.bestScore ?? 0}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums text-[#4B5563]">
                      {st?.bestTimeSeconds ? formatSeconds(st.bestTimeSeconds) : '—'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums text-[#4B5563]">
                      {pct}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Rule Accuracy & Recent History */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#111827] mb-4">
            Maîtrise des règles
          </h2>
          {trackedRules.length === 0 ? (
            <p className="text-sm text-[#6B7280]">
              Terminez une partie de Quiz à trous, Phrases en puzzle ou Détective grammaire pour suivre votre précision par règle.
            </p>
          ) : (
            <ul className="space-y-4">
              {trackedRules.map(({ rule, correct, total, pct }) => (
                <li key={rule.id}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-[#111827]">{rule.title}</span>
                    <span className="font-mono text-xs tabular-nums text-[#4B5563]">
                      {correct}/{total} · {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFF1F5]">
                    <div
                      className={`h-full origin-left ${
                        (pct ?? 0) >= 80
                          ? 'bg-[#059669]'
                          : (pct ?? 0) >= 50
                            ? 'bg-[#D97706]'
                            : 'bg-[#DC2626]'
                      }`}
                      style={{ transform: `scaleX(${Math.max(0.04, (pct ?? 0) / 100)})` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[#E2E6EC] bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#111827] mb-4">
            Dernières parties
          </h2>
          {progress.history.length === 0 ? (
            <p className="text-sm text-[#6B7280]">
              Vos parties terminées s’afficheront ici automatiquement.
            </p>
          ) : (
            <ul className="divide-y divide-[#E2E6EC]">
              {progress.history.slice(0, 8).map((rec) => (
                <li key={rec.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-[#111827] truncate">{rec.gameTitle}</div>
                    <div className="text-xs text-[#6B7280]">
                      {formatDifficultyFr(rec.difficulty)} <span aria-hidden="true">·</span> {rec.correct}/{rec.total} justes
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-semibold text-[#111827] tabular-nums">
                      {rec.score} pts
                    </div>
                    <div className="font-mono text-xs text-[#059669] tabular-nums">
                      +{rec.xpEarned} XP
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
