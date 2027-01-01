import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { Difficulty, GrammarDetectiveItem } from '../types';
import { GRAMMAR_DETECTIVE_ITEMS } from '../data/grammarData';
import { GameHud } from '../components/GameHud';
import { RoundSummary, SummaryLine } from '../components/RoundSummary';
import { playCorrect, playTap, playWrong, playComplete } from '../utils/sound';
import { formatDifficultyFr, shuffle } from '../utils/storage';

interface GrammarDetectiveGameProps {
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

export function GrammarDetectiveGame({
  initialDifficulty,
  focusRuleId,
  soundEnabled,
  previousBest,
  onToggleSound,
  onComplete,
  onExit,
}: GrammarDetectiveGameProps) {
  const [phase, setPhase] = useState<'title' | 'playing' | 'summary'>(focusRuleId ? 'playing' : 'title');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty);
  const [items, setItems] = useState<GrammarDetectiveItem[]>(() =>
    buildCases(initialDifficulty, focusRuleId ?? null)
  );
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<'spot' | 'fix' | 'done'>('spot');
  const [wrongSegIndices, setWrongSegIndices] = useState<number[]>([]);
  const [selectedFix, setSelectedFix] = useState<string | null>(null);
  const [fixWasRight, setFixWasRight] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [results, setResults] = useState<
    { ruleId: string; sentence: string; category: string; correct: boolean }[]
  >([]);
  const [xpEarned, setXpEarned] = useState(0);

  const currentItem = items[index];
  const [shuffledFixes, setShuffledFixes] = useState<string[]>(() =>
    items[0] ? shuffle(items[0].fixOptions) : []
  );

  function startSession(diff: Difficulty, ruleId: string | null = null) {
    const next = buildCases(diff, ruleId);
    setDifficulty(diff);
    setItems(next);
    setIndex(0);
    setStep('spot');
    setWrongSegIndices([]);
    setSelectedFix(null);
    setFixWasRight(null);
    setShuffledFixes(next[0] ? shuffle(next[0].fixOptions) : []);
    setScore(0);
    setCombo(0);
    setResults([]);
    setXpEarned(0);
    setPhase('playing');
  }

  function handleSegmentClick(segIdx: number) {
    if (!currentItem || step !== 'spot') return;
    const seg = currentItem.segments[segIdx];
    if (seg.isError) {
      playTap(soundEnabled);
      setStep('fix');
    } else {
      playWrong(soundEnabled);
      setWrongSegIndices((prev) => (prev.includes(segIdx) ? prev : [...prev, segIdx]));
      setCombo(0);
    }
  }

  function handleChooseFix(option: string) {
    if (!currentItem || step !== 'fix') return;
    setSelectedFix(option);
    const right = option === currentItem.correctFix;
    const firstTrySpot = wrongSegIndices.length === 0;
    const cleanWin = right && firstTrySpot;

    if (right) {
      playCorrect(soundEnabled);
      const nextCombo = cleanWin ? combo + 1 : combo;
      const pts = (firstTrySpot ? 100 : 65) + (cleanWin ? Math.min(30, (nextCombo - 1) * 10) : 0);
      setScore((s) => s + pts);
      setCombo(nextCombo);
      setFixWasRight(true);
    } else {
      playWrong(soundEnabled);
      setCombo(0);
      setFixWasRight(false);
    }

    setResults((prev) => [
      ...prev,
      {
        ruleId: currentItem.ruleId,
        sentence: currentItem.correctedSentence,
        category: currentItem.category,
        correct: cleanWin,
      },
    ]);
    setStep('done');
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
    setStep('spot');
    setWrongSegIndices([]);
    setSelectedFix(null);
    setFixWasRight(null);
    setShuffledFixes(shuffle(items[nextIdx].fixOptions));
  }

  useEffect(() => {
    if (phase !== 'playing') return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Enter' && step === 'done') {
        e.preventDefault();
        handleNext();
      } else if (step === 'fix' && /^[1-3]$/.test(e.key)) {
        const opt = shuffledFixes[Number(e.key) - 1];
        if (opt) handleChooseFix(opt);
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
          className="mb-6 text-sm font-medium text-[#4B5563] hover:text-[#111827] cursor-pointer"
        >
          ← Retour aux jeux
        </button>
        <div className="rounded-xl border border-[#E2E6EC] bg-white p-8">
          <div className="text-xs font-medium text-[#6B7280] mb-2">Repérage &amp; correction</div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827]">
            Détective grammaire
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#4B5563]">
            Lisez chaque phrase comme un correcteur attentif. Cliquez sur la partie contenant une faute, puis choisissez la meilleure correction.
          </p>

          <div className="mt-6">
            <div className="text-xs font-medium text-[#4B5563] mb-2.5">Choisir un niveau</div>
            <div className="inline-flex rounded-lg bg-[#EFF1F5] p-1 gap-1">
              {(['beginner', 'intermediate', 'advanced'] as Difficulty[]).map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setDifficulty(level)}
                  className={`rounded-md px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    difficulty === level
                      ? 'bg-white text-[#111827] shadow-xs'
                      : 'text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {formatDifficultyFr(level)}
                </button>
              ))}
            </div>
          </div>

          <ul className="mt-6 space-y-2 border-t border-[#E2E6EC] pt-5 text-sm text-[#4B5563]">
            <li>Étape 1 : cliquez sur le segment fautif dans la phrase.</li>
            <li>Étape 2 : choisissez la correction parmi 3 propositions (ou tapez 1–3).</li>
            <li>Trouvez et corrigez du premier coup pour le bonus de série.</li>
          </ul>

          <div className="mt-7 flex items-center gap-4">
            <button
              type="button"
              onClick={() => startSession(difficulty)}
              className="rounded-lg bg-[#2563EB] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors cursor-pointer"
            >
              Commencer
            </button>
            <span className="text-xs text-[#6B7280] font-mono tabular-nums">6 enquêtes</span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const lines: SummaryLine[] = results.map((r) => ({
      label: r.sentence,
      detail: r.category,
      correct: r.correct,
    }));
    const correctCount = results.filter((r) => r.correct).length;
    return (
      <RoundSummary
        gameTitle="Détective grammaire"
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

  return (
    <div className="mx-auto max-w-3xl animate-settle">
      <GameHud
        title="Détective grammaire"
        currentIndex={index}
        totalItems={items.length}
        score={score}
        combo={combo}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />

      <div className="rounded-xl border border-[#E2E6EC] bg-white p-6 sm:p-8">
        <div className="text-xs text-[#6B7280] mb-3">
          {currentItem.category} <span aria-hidden="true">·</span>{' '}
          {formatDifficultyFr(currentItem.difficulty)}
          <span aria-hidden="true"> · </span>
          <span className="font-semibold text-[#2563EB]">
            {step === 'spot' ? 'Étape 1 : cliquez sur l’erreur' : step === 'fix' ? 'Étape 2 : choisissez la correction' : 'Enquête résolue'}
          </span>
        </div>

        {/* Interactive sentence segments */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-[#E2E6EC] bg-[#F6F7F9] p-5 sm:p-6">
          {currentItem.segments.map((seg, segIdx) => {
            const isWrongGuess = wrongSegIndices.includes(segIdx);
            const isFoundError = seg.isError && (step === 'fix' || step === 'done');
            let styleClass =
              'border-[#E2E6EC] bg-white text-[#111827] hover:border-[#2563EB] hover:bg-[#EFF6FF] cursor-pointer';
            if (isWrongGuess) {
              styleClass =
                'border-[#CBD5E1] bg-[#EFF1F5] text-[#6B7280] line-through decoration-[#9CA3AF] cursor-default';
            }
            if (isFoundError && step === 'fix') {
              styleClass =
                'border-[#D97706] bg-[#FFFBEB] text-[#92400E] cursor-default';
            }
            if (isFoundError && step === 'done') {
              styleClass = fixWasRight
                ? 'border-[#059669] bg-[#059669]/10 text-[#065F46] cursor-default'
                : 'border-[#DC2626] bg-[#DC2626]/10 text-[#991B1B] cursor-default';
            }

            return (
              <button
                key={segIdx}
                type="button"
                disabled={step !== 'spot' || isWrongGuess}
                onClick={() => handleSegmentClick(segIdx)}
                className={`rounded-lg border px-4 py-2.5 font-display text-lg sm:text-xl font-medium transition-all ${styleClass}`}
              >
                {step === 'done' && seg.isError ? currentItem.correctFix : seg.text}
              </button>
            );
          })}
        </div>

        {step === 'spot' && wrongSegIndices.length > 0 && (
          <p className="mt-3 text-sm text-[#6B7280]">
            Ce segment est correct. Essayez une autre partie de la phrase.
          </p>
        )}

        {/* Step 2: Fix Choices */}
        {step === 'fix' && (
          <div className="mt-6 animate-settle">
            <div className="text-sm font-medium text-[#111827] mb-3">
              Remplacer{' '}
              <span className="font-mono text-[#92400E] bg-[#FFFBEB] px-1.5 py-0.5 rounded">
                {currentItem.segments.find((s) => s.isError)?.text}
              </span>{' '}
              par :
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {shuffledFixes.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChooseFix(opt)}
                  className="flex items-center justify-center gap-2 rounded-lg border border-[#E2E6EC] bg-white px-4 py-3 text-sm font-semibold text-[#111827] hover:border-[#2563EB] hover:bg-[#EFF6FF] transition-all cursor-pointer"
                >
                  <span className="font-mono text-xs text-[#9CA3AF]">{idx + 1}</span>
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Explanation */}
        {step === 'done' && (
          <div
            className={`mt-6 rounded-lg border p-4 animate-settle ${
              fixWasRight
                ? 'border-[#059669]/30 bg-[#059669]/5'
                : 'border-[#DC2626]/30 bg-[#DC2626]/5'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {fixWasRight ? (
                <CheckCircle2 className="h-5 w-5 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="h-5 w-5 text-[#DC2626] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <div
                  className={`text-sm font-semibold ${
                    fixWasRight ? 'text-[#065F46]' : 'text-[#991B1B]'
                  }`}
                >
                  {fixWasRight
                    ? 'Corrigé avec justesse !'
                    : `Correction : « ${currentItem.correctFix} » (vous avez choisi « ${selectedFix} »)`}
                </div>
                <p className="mt-1 text-sm text-[#374151] leading-relaxed">
                  {currentItem.explanation}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 'done' && (
          <div className="mt-6 flex justify-end border-t border-[#E2E6EC] pt-5">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-lg bg-[#111827] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1F2937] transition-colors cursor-pointer"
            >
              {index + 1 >= items.length ? 'Voir les résultats' : 'Enquête suivante'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function buildCases(difficulty: Difficulty, focusRuleId: string | null): GrammarDetectiveItem[] {
  if (focusRuleId) {
    const exact = GRAMMAR_DETECTIVE_ITEMS.filter((item) => item.ruleId === focusRuleId);
    if (exact.length >= 4) return shuffle(exact).slice(0, 6);
    const fill = GRAMMAR_DETECTIVE_ITEMS.filter(
      (item) => item.ruleId !== focusRuleId && item.difficulty === difficulty
    );
    return shuffle([...exact, ...shuffle(fill).slice(0, Math.max(0, 6 - exact.length))]);
  }
  return shuffle(GRAMMAR_DETECTIVE_ITEMS.filter((item) => item.difficulty === difficulty)).slice(0, 6);
}
