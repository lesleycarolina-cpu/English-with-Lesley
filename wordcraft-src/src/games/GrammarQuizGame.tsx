import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Scissors,
  Languages,
} from 'lucide-react';
import { Difficulty, GrammarQuizItem } from '../types';
import { GRAMMAR_QUIZ_ITEMS } from '../data/grammarData';
import { GameHud } from '../components/GameHud';
import { RoundSummary, SummaryLine } from '../components/RoundSummary';
import { playComplete, playCorrect, playTap, playWrong } from '../utils/sound';
import { formatDifficultyFr, shuffle } from '../utils/storage';

interface GrammarQuizGameProps {
  initialDifficulty: Difficulty;
  focusRuleId?: string | null;
  soundEnabled: boolean;
  previousBest: number;
  onToggleSound: () => void;
  onComplete: (result: {
    difficulty: Difficulty;
    score: number;
    correct: number;
    total: number;
    xpEarned: number;
    ruleResults: { ruleId: string; correct: boolean }[];
  }) => void;
  onExit: () => void;
}

function buildQuizItems(difficulty: Difficulty, focusRuleId: string | null): GrammarQuizItem[] {
  if (focusRuleId) {
    const exact = GRAMMAR_QUIZ_ITEMS.filter((item) => item.ruleId === focusRuleId);
    if (exact.length >= 4) return shuffle(exact).slice(0, 6);
    const fill = GRAMMAR_QUIZ_ITEMS.filter(
      (item) => item.ruleId !== focusRuleId && item.difficulty === difficulty
    );
    return shuffle([...exact, ...shuffle(fill).slice(0, Math.max(0, 6 - exact.length))]);
  }
  return shuffle(GRAMMAR_QUIZ_ITEMS.filter((item) => item.difficulty === difficulty)).slice(0, 6);
}

export function GrammarQuizGame({
  initialDifficulty,
  focusRuleId,
  soundEnabled,
  previousBest,
  onToggleSound,
  onComplete,
  onExit,
}: GrammarQuizGameProps) {
  const [phase, setPhase] = useState<'title' | 'playing' | 'summary'>(
    focusRuleId ? 'playing' : 'title'
  );
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty);
  const [items, setItems] = useState<GrammarQuizItem[]>(() =>
    buildQuizItems(initialDifficulty, focusRuleId ?? null)
  );
  const [index, setIndex] = useState(0);
  const [options, setOptions] = useState<string[]>(() =>
    items[0] ? shuffle(items[0].options) : []
  );
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [results, setResults] = useState<
    { ruleId: string; sentence: string; detail: string; correct: boolean }[]
  >([]);
  const [xpEarned, setXpEarned] = useState(0);

  const currentItem = items[index];

  function startSession(diff: Difficulty, ruleId: string | null = null) {
    const next = buildQuizItems(diff, ruleId);
    setDifficulty(diff);
    setItems(next);
    setIndex(0);
    setOptions(next[0] ? shuffle(next[0].options) : []);
    setEliminated([]);
    setPicked(null);
    setShowTranslation(false);
    setScore(0);
    setCombo(0);
    setResults([]);
    setXpEarned(0);
    setPhase('playing');
  }

  function handleFiftyFifty() {
    if (!currentItem || picked || eliminated.length > 0) return;
    const wrongOpts = shuffle(options.filter((o) => o !== currentItem.correctAnswer));
    playTap(soundEnabled);
    setEliminated(wrongOpts.slice(0, 2));
  }

  function handlePick(option: string) {
    if (!currentItem || picked || eliminated.includes(option)) return;
    setPicked(option);
    const isCorrect = option === currentItem.correctAnswer;
    const usedHint = eliminated.length > 0;

    if (isCorrect) {
      playCorrect(soundEnabled);
      const nextCombo = combo + 1;
      const pts = (usedHint ? 75 : 100) + Math.min(30, (nextCombo - 1) * 10);
      setScore((s) => s + pts);
      setCombo(nextCombo);
    } else {
      playWrong(soundEnabled);
      setCombo(0);
    }

    const fullSentence = `${currentItem.sentenceBefore} ${currentItem.correctAnswer} ${currentItem.sentenceAfter}`;
    setResults((prev) => [
      ...prev,
      {
        ruleId: currentItem.ruleId,
        sentence: fullSentence,
        detail: currentItem.category,
        correct: isCorrect && !usedHint,
      },
    ]);
  }

  function handleNext() {
    if (index + 1 >= items.length) {
      const correctCount = results.filter((r) => r.correct).length;
      const earned = 30 + correctCount * 15 + (correctCount === items.length ? 25 : 0);
      setXpEarned(earned);
      playComplete(soundEnabled);
      onComplete({
        difficulty,
        score,
        correct: correctCount,
        total: items.length,
        xpEarned: earned,
        ruleResults: results.map((r) => ({ ruleId: r.ruleId, correct: r.correct })),
      });
      setPhase('summary');
      return;
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    setOptions(shuffle(items[nextIdx].options));
    setEliminated([]);
    setPicked(null);
    setShowTranslation(false);
  }

  useEffect(() => {
    if (phase !== 'playing') return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Enter' && picked) {
        e.preventDefault();
        handleNext();
      } else if (!picked && /^[1-4]$/.test(e.key)) {
        const opt = options[Number(e.key) - 1];
        if (opt && !eliminated.includes(opt)) {
          handlePick(opt);
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (phase === 'title') {
    return (
      <div className="mx-auto max-w-2xl animate-settle">
        <button
          type="button"
          onClick={onExit}
          className="mb-6 text-sm font-medium text-[#443E3E] hover:text-[#1D1A1A] cursor-pointer"
        >
          ← Retour aux jeux
        </button>
        <div className="rounded-xl border border-[#DDD5D4] bg-white p-8">
          <div className="text-xs font-medium text-[#443E3E] mb-2">Règles &amp; pièges clés</div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
            Quiz à trous
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#443E3E]">
            Complétez chaque phrase anglaise en choisissant la bonne forme grammaticale. Recevez aussitôt un retour précis et une explication détaillée en français, pensée pour les francophones.
          </p>

          <div className="mt-6">
            <div className="text-xs font-medium text-[#443E3E] mb-2.5">Choisir un niveau</div>
            <div className="inline-flex rounded-lg bg-[#F4F0EF] p-1 gap-1">
              {(['beginner', 'intermediate', 'advanced'] as Difficulty[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`rounded-md px-2.5 sm:px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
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

          <ul className="mt-6 space-y-2 border-t border-[#DDD5D4] pt-5 text-sm text-[#443E3E]">
            <li>Cliquez sur une réponse (ou appuyez sur 1–4) pour remplir le blanc.</li>
            <li>Utilisez l’indice 50/50 ou affichez la traduction française si besoin.</li>
            <li>Chaque choix déclenche une explication sur mesure en français.</li>
          </ul>

          <div className="mt-7 flex items-center gap-4">
            <button
              type="button"
              onClick={() => startSession(difficulty)}
              className="rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
            >
              Commencer le quiz
            </button>
            <span className="text-xs text-[#443E3E] font-mono tabular-nums">6 phrases</span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const lines: SummaryLine[] = results.map((r) => ({
      label: r.sentence,
      detail: r.detail,
      correct: r.correct,
    }));
    const correctCount = results.filter((r) => r.correct).length;
    return (
      <RoundSummary
        gameTitle="Quiz à trous"
        difficulty={difficulty}
        score={score}
        correct={correctCount}
        total={items.length}
        xpEarned={xpEarned}
        lines={lines}
        isNewBest={score > previousBest && score > 0}
        onPlayAgain={() => startSession(difficulty, focusRuleId ?? null)}
        onBackToHub={onExit}
      />
    );
  }

  if (!currentItem) return null;

  const isAnswerCorrect = picked === currentItem.correctAnswer;
  const feedbackText = picked
    ? isAnswerCorrect
      ? currentItem.correctExplanation
      : currentItem.wrongExplanation[picked] ?? currentItem.correctExplanation
    : '';

  return (
    <div className="mx-auto max-w-3xl animate-settle">
      <GameHud
        title="Quiz à trous"
        currentIndex={index}
        totalItems={items.length}
        score={score}
        combo={combo}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />

      <div className="rounded-xl border border-[#DDD5D4] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#443E3E] mb-5">
          <span>
            {currentItem.category} <span aria-hidden="true">·</span>{' '}
            {formatDifficultyFr(currentItem.difficulty)}
          </span>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#443E3E] hover:text-[#1D1A1A] cursor-pointer"
            >
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
              {showTranslation ? 'Masquer la traduction' : 'Traduction'}
            </button>
            <button
              type="button"
              onClick={handleFiftyFifty}
              disabled={!!picked || eliminated.length > 0}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8A5200] hover:text-[#5F3900] disabled:opacity-40 cursor-pointer"
            >
              <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
              Indice 50/50
            </button>
          </div>
        </div>

        {/* Fill-in-the-blank sentence */}
        <p className="font-display text-2xl sm:text-[30px] leading-[1.45] text-[#1D1A1A]">
          {currentItem.sentenceBefore}{' '}
          <span
            className={`inline-block min-w-[110px] border-b-2 px-2.5 pb-0.5 text-center font-sans text-xl sm:text-2xl font-semibold transition-colors ${
              !picked
                ? 'border-[#0A6C61] text-[#0A6C61] bg-[#DDF6F3] rounded-t'
                : isAnswerCorrect
                  ? 'border-[#1F6335] text-[#1F6335] bg-[#1F6335]/5 rounded-t'
                  : 'border-[#BF1B33] text-[#BF1B33] bg-[#BF1B33]/5 rounded-t'
            }`}
          >
            {picked ? currentItem.correctAnswer : '________'}
          </span>{' '}
          {currentItem.sentenceAfter}
        </p>

        {(showTranslation || picked) && (
          <p className="mt-3 text-sm italic text-[#443E3E] animate-settle">
            « {currentItem.frenchTranslation} »
          </p>
        )}

        {/* Answer Options */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {options.map((opt, idx) => {
            const isElim = eliminated.includes(opt);
            const isChosen = picked === opt;
            const isRight = opt === currentItem.correctAnswer;

            let cls =
              'border-[#DDD5D4] bg-white text-[#1D1A1A] hover:border-[#0A6C61] hover:bg-[#DDF6F3] cursor-pointer';
            if (isElim) {
              cls = 'border-[#DDD5D4] bg-[#F4F0EF] text-[#6E6666] line-through cursor-not-allowed';
            }
            if (picked) {
              if (isRight) {
                cls = 'border-[#1F6335] bg-[#1F6335]/10 text-[#173F23] cursor-default';
              } else if (isChosen) {
                cls = 'border-[#BF1B33] bg-[#BF1B33]/10 text-[#8F1226] animate-shake cursor-default';
              } else {
                cls = 'border-[#DDD5D4] bg-[#F4F0EF] text-[#6E6666] cursor-default';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={!!picked || isElim}
                onClick={() => handlePick(opt)}
                className={`flex items-center justify-between rounded-lg border px-5 py-3.5 text-left text-[15px] font-semibold transition-all ${cls}`}
              >
                <span className="flex items-center gap-3">
                  <span className="font-mono text-xs text-[#6E6666]">{idx + 1}</span>
                  <span>{opt}</span>
                </span>
                {picked && isRight && (
                  <CheckCircle2 className="h-4 w-4 text-[#1F6335] shrink-0" aria-hidden="true" />
                )}
                {picked && isChosen && !isRight && (
                  <XCircle className="h-4 w-4 text-[#BF1B33] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Immediate French Explanation */}
        {picked && (
          <div
            className={`mt-6 rounded-lg border p-4 animate-settle ${
              isAnswerCorrect
                ? 'border-[#1F6335]/30 bg-[#1F6335]/5'
                : 'border-[#BF1B33]/30 bg-[#BF1B33]/5'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isAnswerCorrect ? (
                <CheckCircle2 className="h-5 w-5 text-[#1F6335] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="h-5 w-5 text-[#BF1B33] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <div
                  className={`text-sm font-semibold ${
                    isAnswerCorrect ? 'text-[#173F23]' : 'text-[#8F1226]'
                  }`}
                >
                  {isAnswerCorrect
                    ? 'Bonne réponse !'
                    : `Incorrect — la bonne réponse était « ${currentItem.correctAnswer} »`}
                </div>
                <p className="mt-1.5 text-sm text-[#3A3434] leading-relaxed">{feedbackText}</p>
              </div>
            </div>
          </div>
        )}

        {picked && (
          <div className="mt-6 flex justify-end border-t border-[#DDD5D4] pt-5">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
            >
              {index + 1 >= items.length ? 'Voir les résultats' : 'Phrase suivante'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
