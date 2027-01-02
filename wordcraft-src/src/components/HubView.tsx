import { ArrowRight } from 'lucide-react';
import { Difficulty, GameId, ProgressData } from '../types';
import { GAME_CATALOG } from '../data/gameCatalog';
import { GRAMMAR_RULES } from '../data/grammarData';
import { VOCAB_WORDS } from '../data/vocabularyData';
import { GameCoverImage } from './GameCoverImage';
import {
  formatDifficultyFr,
  formatSeconds,
  getOverallAccuracy,
  getRankInfo,
} from '../utils/storage';

interface HubViewProps {
  progress: ProgressData;
  difficulty: Difficulty;
  onChangeDifficulty: (d: Difficulty) => void;
  onSelectGame: (id: GameId) => void;
  onOpenGuide: () => void;
  onOpenWords: () => void;
}

export function HubView({
  progress,
  difficulty,
  onChangeDifficulty,
  onSelectGame,
  onOpenGuide,
  onOpenWords,
}: HubViewProps) {
  const rank = getRankInfo(progress.xp);
  const accuracy = getOverallAccuracy(progress);
  const wordOfDay = VOCAB_WORDS[new Date().getDate() % VOCAB_WORDS.length];
  const ruleOfDay = GRAMMAR_RULES[new Date().getDate() % GRAMMAR_RULES.length];

  return (
    <div className="animate-settle">
      {/* Editorial Hero Header + Compact Stats Strip */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-4">
        <div className="max-w-2xl">
          <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08] text-[#1D1A1A] text-balance">
            Progressez en anglais grâce à des mini-jeux rapides.
          </h1>
          <p className="mt-4 text-base sm:text-[17px] leading-relaxed text-[#443E3E] max-w-xl">
            Six jeux pensés pour les francophones : quiz à trous, paires de mots chronométrées, puzzles de syntaxe et pièges à éviter — avec toutes les explications en français.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onSelectGame('grammar-quiz')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D1A1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
            >
              Lancer le quiz à trous
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-[#443E3E]">Niveau</span>
              <div className="inline-flex rounded-lg bg-white p-1 gap-0.5 rounded-full">
                {(['beginner', 'intermediate', 'advanced'] as Difficulty[]).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => onChangeDifficulty(level)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      difficulty === level
                        ? 'bg-[#FFC629] text-[#1D1A1A]'
                        : 'text-[#443E3E] hover:text-[#1D1A1A]'
                    }`}
                  >
                    {formatDifficultyFr(level)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Clean Unboxed Progress Snapshot */}
        <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-4 sm:grid-cols-3 sm:gap-6 lg:gap-8 shrink-0 rounded-xl bg-white p-5">
          <div>
            <div className="text-xs text-[#443E3E]">Rang · Niv. {rank.level}</div>
            <div className="mt-1 font-display text-base sm:text-lg font-semibold text-[#1D1A1A] whitespace-nowrap">
              {rank.title}
            </div>
            <div className="mt-0.5 font-mono text-xs text-[#443E3E] tabular-nums">
              {progress.xp} XP
            </div>
          </div>
          <div>
            <div className="text-xs text-[#443E3E]">Série</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1D1A1A] tabular-nums">
              {progress.currentStreak}j
            </div>
            <div className="mt-0.5 text-xs text-[#443E3E]">
              Record {progress.bestStreak}j
            </div>
          </div>
          <div>
            <div className="text-xs text-[#443E3E]">Précision</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-[#1D1A1A] tabular-nums">
              {accuracy.total > 0 ? `${accuracy.pct}%` : '—'}
            </div>
            <div className="mt-0.5 text-xs text-[#443E3E] tabular-nums">
              {progress.savedWordIds.length} mots sauvés
            </div>
          </div>
        </div>
      </section>

      {/* 3x2 Illustrated Mini-Game Grid */}
      <section className="py-10">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1D1A1A]">
            Choisir un mini-jeu
          </h2>
          <span className="text-xs text-[#443E3E]">6 jeux interactifs · Explications en français</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {GAME_CATALOG.map((game, idx) => {
            const stats = progress.games[game.id];
            const bestInfo =
              stats.roundsPlayed > 0
                ? game.id === 'vocab-match' && stats.bestTimeSeconds
                  ? `Record ${stats.bestScore} pts · ${formatSeconds(stats.bestTimeSeconds)}`
                  : `Record ${stats.bestScore} pts · ${stats.roundsPlayed} partie(s)`
                : 'Prêt à jouer';

            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onSelectGame(game.id)}
                className="group flex flex-col overflow-hidden rounded-xl bg-white text-left transition-all hover:-translate-y-1 cursor-pointer"
              >
                <div className="aspect-[5/3] w-full overflow-hidden bg-[#F4F0EF]">
                  <GameCoverImage
                    title={game.title}
                    accentHex={game.accentHex}
                    className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-3 text-xs text-[#443E3E]">
                    <span>
                      0{idx + 1}. {game.skillLabel}
                    </span>
                    <span className="font-mono tabular-nums">{game.durationLabel}</span>
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-[#1D1A1A] group-hover:text-[#0A6C61] transition-colors">
                    {game.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#443E3E] flex-1">
                    {game.shortDesc}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-[#DDD5D4] pt-3.5 text-xs">
                    <span className="font-mono tabular-nums text-[#443E3E]">{bestInfo}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0A6C61]">
                      Jouer
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Quiet Editorial Daily Study Strip */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl bg-white p-6">
          <div className="text-xs font-medium text-[#443E3E]">Mot du jour</div>
          <div className="mt-2 flex items-baseline gap-2.5">
            <h3 className="font-display text-2xl font-semibold text-[#1D1A1A]">
              {wordOfDay.word}
            </h3>
            <span className="font-mono text-xs text-[#443E3E]">{wordOfDay.pronunciation}</span>
            <span className="text-xs italic text-[#443E3E]">{wordOfDay.partOfSpeech}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#443E3E]">{wordOfDay.definition}</p>
          <p className="mt-1.5 text-xs italic text-[#443E3E]">« {wordOfDay.example} »</p>
          <button
            type="button"
            onClick={onOpenWords}
            className="mt-4 text-sm font-semibold text-[#0A6C61] hover:text-[#07524A] cursor-pointer"
          >
            Ouvrir le lexique →
          </button>
        </div>

        <div className="rounded-xl bg-white p-6">
          <div className="text-xs font-medium text-[#443E3E]">Règle à retenir</div>
          <h3 className="mt-2 font-display text-2xl font-semibold text-[#1D1A1A]">
            {ruleOfDay.title}
          </h3>
          <div className="mt-2 rounded-md bg-[#F4F0EF] px-3 py-1.5 font-mono text-xs text-[#3A3434] inline-block">
            {ruleOfDay.formula}
          </div>
          <p className="mt-2 text-sm leading-relaxed text-[#443E3E]">{ruleOfDay.tip}</p>
          <button
            type="button"
            onClick={onOpenGuide}
            className="mt-4 text-sm font-semibold text-[#0A6C61] hover:text-[#07524A] cursor-pointer"
          >
            Explorer le guide de grammaire →
          </button>
        </div>
      </section>
    </div>
  );
}
