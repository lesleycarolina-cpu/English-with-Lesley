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
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#DDD5D4] pb-8">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
            Progrès
          </h1>
          <p className="mt-2 text-[15px] text-[#443E3E]">
            Vos scores, séries et mots sauvegardés sont enregistrés localement dans ce navigateur.
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5D4] bg-white px-3.5 py-2 text-xs font-medium text-[#443E3E] hover:text-[#BF1B33] hover:border-[#BF1B33]/40 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Réinitialiser
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#443E3E]">Effacer les données locales ?</span>
            <button
              type="button"
              onClick={() => {
                onReset();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-[#BF1B33] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#8F1226] cursor-pointer"
            >
              Confirmer
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-[#DDD5D4] bg-white px-3 py-1.5 text-xs font-medium text-[#443E3E] cursor-pointer"
            >
              Annuler
            </button>
          </div>
        )}
      </div>

      {/* Rank Card + Key Totals */}
      <section className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-[#DDD5D4] bg-white p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="text-xs text-[#443E3E]">Niveau actuel · Niv. {rank.level}</div>
              <div className="mt-1 font-display text-3xl font-semibold text-[#1D1A1A]">
                {rank.title}
              </div>
            </div>
            <div className="font-mono text-sm tabular-nums text-[#443E3E]">
              {progress.xp} / {rank.nextMax} XP
            </div>
          </div>
          <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[#F4F0EF]">
            <div
              className="h-full bg-[#1D1A1A] origin-left transition-transform duration-300"
              style={{ transform: `scaleX(${Math.max(0.02, rank.progressPct / 100)})` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-[#443E3E]">
            {rank.nextMax - progress.xp > 0
              ? `Encore ${rank.nextMax - progress.xp} XP avant le niveau suivant.`
              : 'Rang maximal atteint. Gardez votre série active !'}
          </p>
        </div>

        <div className="rounded-xl border border-[#DDD5D4] bg-white p-6 grid grid-cols-2 gap-4">
          <div>
            <div className="text-xs text-[#443E3E]">Précision</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1D1A1A] tabular-nums">
              {accuracy.total > 0 ? `${accuracy.pct}%` : '—'}
            </div>
            <div className="text-xs text-[#443E3E] tabular-nums">
              {accuracy.correct}/{accuracy.total} justes
            </div>
          </div>
          <div>
            <div className="text-xs text-[#443E3E]">Série</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1D1A1A] tabular-nums">
              {progress.currentStreak}j
            </div>
            <div className="text-xs text-[#443E3E] tabular-nums">
              Record {progress.bestStreak}j
            </div>
          </div>
          <div>
            <div className="text-xs text-[#443E3E]">Mots sauvés</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1D1A1A] tabular-nums">
              {progress.savedWordIds.length}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#443E3E]">Maîtrisés</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1F6335] tabular-nums">
              {progress.masteredWordIds.length}
            </div>
          </div>
        </div>
      </section>

      {/* Per-Game Table */}
      <section className="mt-8 rounded-xl border border-[#DDD5D4] bg-white overflow-hidden">
        <div className="border-b border-[#DDD5D4] px-6 py-4">
          <h2 className="font-display text-xl font-semibold text-[#1D1A1A]">Records par jeu</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#DDD5D4] text-xs font-medium text-[#443E3E]">
                <th className="px-6 py-3">Jeu</th>
                <th className="px-6 py-3 text-right">Parties</th>
                <th className="px-6 py-3 text-right">Meilleur score</th>
                <th className="px-6 py-3 text-right">Meilleur temps</th>
                <th className="px-6 py-3 text-right">Précision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DDD5D4]">
              {allGames.map((g) => {
                const st = progress.games[g.id];
                const pct =
                  st && st.totalAnswers > 0
                    ? `${Math.round((st.correctAnswers / st.totalAnswers) * 100)}%`
                    : '—';
                return (
                  <tr key={g.id} className="hover:bg-[#F4F0EF]">
                    <td className="px-6 py-3.5 font-medium text-[#1D1A1A]">{g.title}</td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums text-[#443E3E]">
                      {st?.roundsPlayed ?? 0}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums text-[#1D1A1A] font-semibold">
                      {st?.bestScore ?? 0}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums text-[#443E3E]">
                      {st?.bestTimeSeconds ? formatSeconds(st.bestTimeSeconds) : '—'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums text-[#443E3E]">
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
        <section className="rounded-xl border border-[#DDD5D4] bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#1D1A1A] mb-4">
            Maîtrise des règles
          </h2>
          {trackedRules.length === 0 ? (
            <p className="text-sm text-[#443E3E]">
              Terminez une partie de Quiz à trous, Phrases en puzzle ou Détective grammaire pour suivre votre précision par règle.
            </p>
          ) : (
            <ul className="space-y-4">
              {trackedRules.map(({ rule, correct, total, pct }) => (
                <li key={rule.id}>
                  <div className="flex items-center justify-between text-sm mb-1.5">
                    <span className="font-medium text-[#1D1A1A]">{rule.title}</span>
                    <span className="font-mono text-xs tabular-nums text-[#443E3E]">
                      {correct}/{total} · {pct}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4F0EF]">
                    <div
                      className={`h-full origin-left ${
                        (pct ?? 0) >= 80
                          ? 'bg-[#1F6335]'
                          : (pct ?? 0) >= 50
                            ? 'bg-[#8A5200]'
                            : 'bg-[#BF1B33]'
                      }`}
                      style={{ transform: `scaleX(${Math.max(0.04, (pct ?? 0) / 100)})` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[#DDD5D4] bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-[#1D1A1A] mb-4">
            Dernières parties
          </h2>
          {progress.history.length === 0 ? (
            <p className="text-sm text-[#443E3E]">
              Vos parties terminées s’afficheront ici automatiquement.
            </p>
          ) : (
            <ul className="divide-y divide-[#DDD5D4]">
              {progress.history.slice(0, 8).map((rec) => (
                <li key={rec.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <div className="font-medium text-[#1D1A1A] truncate">{rec.gameTitle}</div>
                    <div className="text-xs text-[#443E3E]">
                      {formatDifficultyFr(rec.difficulty)} <span aria-hidden="true">·</span> {rec.correct}/{rec.total} justes
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono font-semibold text-[#1D1A1A] tabular-nums">
                      {rec.score} pts
                    </div>
                    <div className="font-mono text-xs text-[#1F6335] tabular-nums">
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
