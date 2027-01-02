import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Lightbulb, RotateCcw, ArrowRight, Eye } from 'lucide-react';
import { Difficulty, SentenceBuilderItem } from '../types';
import { SENTENCE_BUILDER_ITEMS } from '../data/grammarData';
import { GameHud } from '../components/GameHud';
import { RoundSummary, SummaryLine } from '../components/RoundSummary';
import { playCorrect, playTap, playWrong, playComplete } from '../utils/sound';
import { formatDifficultyFr, shuffle } from '../utils/storage';

interface Token {
  id: string;
  text: string;
  isDistractor: boolean;
}

interface SentenceBuilderGameProps {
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

export function SentenceBuilderGame({
  initialDifficulty,
  focusRuleId,
  soundEnabled,
  previousBest,
  onToggleSound,
  onComplete,
  onExit,
}: SentenceBuilderGameProps) {
  const [phase, setPhase] = useState<'title' | 'playing' | 'summary'>(focusRuleId ? 'playing' : 'title');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty);
  const [items, setItems] = useState<SentenceBuilderItem[]>(() =>
    buildSessionItems(initialDifficulty, focusRuleId ?? null)
  );
  const [index, setIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [lockedCount, setLockedCount] = useState(0);
  const [showPattern, setShowPattern] = useState(false);
  const [checked, setChecked] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [usedHintThisItem, setUsedHintThisItem] = useState(false);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [results, setResults] = useState<
    { ruleId: string; prompt: string; sentence: string; correct: boolean }[]
  >([]);
  const [xpEarned, setXpEarned] = useState(0);

  const currentItem = items[index];

  const poolTokens = useMemo<Token[]>(() => {
    if (!currentItem) return [];
    const base: Token[] = currentItem.words.map((w, i) => ({
      id: `${currentItem.id}-w-${i}`,
      text: w,
      isDistractor: false,
    }));
    const dist: Token[] = (currentItem.distractors ?? []).map((w, i) => ({
      id: `${currentItem.id}-d-${i}`,
      text: w,
      isDistractor: true,
    }));
    return shuffle([...base, ...dist]);
  }, [currentItem]);

  const tokenMap = useMemo(() => {
    const map = new Map<string, Token>();
    for (const t of poolTokens) map.set(t.id, t);
    return map;
  }, [poolTokens]);

  const availableTokens = poolTokens.filter((t) => !selectedIds.includes(t.id));

  function startSession(diff: Difficulty, ruleId: string | null = null) {
    const nextItems = buildSessionItems(diff, ruleId);
    setDifficulty(diff);
    setItems(nextItems);
    setIndex(0);
    setSelectedIds([]);
    setLockedCount(0);
    setShowPattern(false);
    setChecked('idle');
    setUsedHintThisItem(false);
    setScore(0);
    setCombo(0);
    setResults([]);
    setXpEarned(0);
    setPhase('playing');
  }

  function handleSelectToken(id: string) {
    if (checked !== 'idle') return;
    playTap(soundEnabled);
    setSelectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }

  function handleRemoveToken(idx: number) {
    if (checked !== 'idle' || idx < lockedCount) return;
    playTap(soundEnabled);
    setSelectedIds((prev) => prev.filter((_, i) => i !== idx));
  }

  function handleClear() {
    if (checked !== 'idle') return;
    playTap(soundEnabled);
    setSelectedIds((prev) => prev.slice(0, lockedCount));
  }

  function handleHint() {
    if (!currentItem || checked !== 'idle') return;
    const targetWords = currentItem.words;
    // Find first mismatch or next missing slot
    let nextPos = 0;
    while (
      nextPos < selectedIds.length &&
      nextPos < targetWords.length &&
      tokenMap.get(selectedIds[nextPos])?.text === targetWords[nextPos]
    ) {
      nextPos++;
    }
    if (nextPos >= targetWords.length) return;
    const targetText = targetWords[nextPos];
    const kept = selectedIds.slice(0, nextPos);
    const candidate = poolTokens.find(
      (t) => !t.isDistractor && t.text === targetText && !kept.includes(t.id)
    );
    if (!candidate) return;
    playTap(soundEnabled);
    setSelectedIds([...kept, candidate.id]);
    setLockedCount(nextPos + 1);
    setUsedHintThisItem(true);
  }

  function handleCheck() {
    if (!currentItem || selectedIds.length === 0 || checked !== 'idle') return;
    const built = selectedIds.map((id) => tokenMap.get(id)?.text ?? '').join(' ');
    const target = currentItem.words.join(' ');
    const isCorrect = built === target;

    if (isCorrect) {
      playCorrect(soundEnabled);
      const nextCombo = combo + 1;
      const pts = (usedHintThisItem ? 70 : 100) + Math.min(30, (nextCombo - 1) * 10);
      setScore((s) => s + pts);
      setCombo(nextCombo);
      setChecked('correct');
    } else {
      playWrong(soundEnabled);
      setCombo(0);
      setChecked('wrong');
    }

    setResults((prev) => [
      ...prev,
      {
        ruleId: currentItem.ruleId,
        prompt: currentItem.prompt,
        sentence: target,
        correct: isCorrect && !usedHintThisItem,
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
    setIndex((i) => i + 1);
    setSelectedIds([]);
    setLockedCount(0);
    setShowPattern(false);
    setChecked('idle');
    setUsedHintThisItem(false);
  }

  useEffect(() => {
    if (phase !== 'playing') return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Enter') {
        if (checked === 'idle' && selectedIds.length >= (currentItem?.words.length ?? 1)) {
          e.preventDefault();
          handleCheck();
        } else if (checked !== 'idle') {
          e.preventDefault();
          handleNext();
        }
      } else if (e.key === 'Backspace' && checked === 'idle') {
        if (selectedIds.length > lockedCount) {
          e.preventDefault();
          handleRemoveToken(selectedIds.length - 1);
        }
      } else if (/^[1-9]$/.test(e.key) && checked === 'idle') {
        const idx = Number(e.key) - 1;
        const tok = availableTokens[idx];
        if (tok) {
          handleSelectToken(tok.id);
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
          <div className="text-xs font-medium text-[#443E3E] mb-2">Syntaxe &amp; ordre des mots</div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
            Phrases en puzzle
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#443E3E]">
            Assemblez les étiquettes mélangées pour former une phrase anglaise naturelle et correcte. Un modèle facultatif et une explication en français accompagnent chaque défi.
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
            <li>Cliquez sur les étiquettes (ou tapez 1–9) pour placer les mots dans l’ordre.</li>
            <li>Méfiez-vous du mot intrus qui ne respecte pas la règle.</li>
            <li>Appuyez sur Entrée pour vérifier ou passer au défi suivant.</li>
          </ul>

          <div className="mt-7 flex items-center gap-4">
            <button
              type="button"
              onClick={() => startSession(difficulty)}
              className="rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
            >
              Commencer
            </button>
            <span className="text-xs text-[#443E3E] font-mono tabular-nums">6 défis</span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const lines: SummaryLine[] = results.map((r) => ({
      label: r.sentence,
      detail: r.prompt,
      correct: r.correct,
    }));
    const correctCount = results.filter((r) => r.correct).length;
    return (
      <RoundSummary
        gameTitle="Phrases en puzzle"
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
        title="Phrases en puzzle"
        currentIndex={index}
        totalItems={items.length}
        score={score}
        combo={combo}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />

      <div className="rounded-xl border border-[#DDD5D4] bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#443E3E] mb-3">
          <span>
            {currentItem.category} <span aria-hidden="true">·</span>{' '}
            {formatDifficultyFr(currentItem.difficulty)}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setShowPattern((p) => !p)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#443E3E] hover:text-[#1D1A1A] cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              {showPattern ? 'Masquer le modèle' : 'Voir le modèle'}
            </button>
            <button
              type="button"
              onClick={handleHint}
              disabled={checked !== 'idle'}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8A5200] hover:text-[#5F3900] disabled:opacity-40 cursor-pointer"
            >
              <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
              Mot suivant
            </button>
          </div>
        </div>

        <h2 className="font-display text-2xl sm:text-[28px] font-semibold leading-snug text-[#1D1A1A] text-balance">
          {currentItem.prompt}
        </h2>

        {showPattern && (
          <div className="mt-3 rounded-lg bg-[#F4F0EF] px-4 py-2.5 font-mono text-xs text-[#3A3434]">
            Modèle : {currentItem.pattern}
          </div>
        )}

        {/* Answer Tray */}
        <div
          className={`mt-6 min-h-[84px] rounded-lg border border-dashed p-3.5 flex flex-wrap items-center gap-2 transition-colors ${
            checked === 'correct'
              ? 'border-[#1F6335] bg-[#1F6335]/5'
              : checked === 'wrong'
                ? 'border-[#BF1B33] bg-[#BF1B33]/5 animate-shake'
                : 'border-[#8A8181] bg-[#F4F0EF]'
          }`}
        >
          {selectedIds.length === 0 ? (
            <span className="text-sm text-[#443E3E] px-1">
              Cliquez sur les étiquettes ci-dessous pour former votre phrase…
            </span>
          ) : (
            selectedIds.map((id, idx) => {
              const token = tokenMap.get(id);
              if (!token) return null;
              const isLocked = idx < lockedCount;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleRemoveToken(idx)}
                  disabled={checked !== 'idle' || isLocked}
                  className={`animate-tile-pop rounded-lg border px-3.5 py-2 text-sm font-semibold transition-all cursor-pointer ${
                    isLocked
                      ? 'border-[#8A5200]/50 bg-[#FFF1C9] text-[#5F3900]'
                      : 'border-[#0A6C61]/30 bg-white text-[#1D1A1A] hover:border-[#0A6C61]'
                  } disabled:cursor-default`}
                >
                  {token.text}
                </button>
              );
            })
          )}
        </div>

        {/* Word Tile Bank */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5 min-h-[52px]">
          {availableTokens.map((tok, i) => (
            <button
              key={tok.id}
              type="button"
              onClick={() => handleSelectToken(tok.id)}
              disabled={checked !== 'idle'}
              className="group relative inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5D4] bg-white px-4 py-2.5 text-sm font-medium text-[#1D1A1A] hover:border-[#0A6C61] hover:bg-[#DDF6F3] active:scale-[0.97] transition-all disabled:opacity-45 cursor-pointer"
            >
              <span className="font-mono text-[10px] text-[#6E6666] hidden sm:inline">
                {i < 9 ? i + 1 : ''}
              </span>
              {tok.text}
            </button>
          ))}
        </div>

        {/* Feedback Banner */}
        {checked !== 'idle' && (
          <div
            className={`mt-6 rounded-lg border p-4 animate-settle ${
              checked === 'correct'
                ? 'border-[#1F6335]/30 bg-[#1F6335]/5'
                : 'border-[#BF1B33]/30 bg-[#BF1B33]/5'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {checked === 'correct' ? (
                <CheckCircle2 className="h-5 w-5 text-[#1F6335] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="h-5 w-5 text-[#BF1B33] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div className="min-w-0">
                <div
                  className={`text-sm font-semibold ${
                    checked === 'correct' ? 'text-[#173F23]' : 'text-[#8F1226]'
                  }`}
                >
                  {checked === 'correct' ? 'Ordre des mots exact !' : 'Pas tout à fait'}
                </div>
                {checked === 'wrong' && (
                  <p className="mt-1 text-sm font-medium text-[#1D1A1A]">
                    Phrase correcte : {currentItem.words.join(' ')}
                  </p>
                )}
                <p className="mt-1 text-sm text-[#3A3434] leading-relaxed">
                  {currentItem.explanation}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Action Row */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#DDD5D4] pt-5">
          {checked === 'idle' ? (
            <>
              <button
                type="button"
                onClick={handleClear}
                disabled={selectedIds.length <= lockedCount}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#DDD5D4] bg-white px-4 py-2.5 text-sm font-medium text-[#443E3E] hover:text-[#1D1A1A] hover:bg-[#F4F0EF] disabled:opacity-40 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Effacer
              </button>
              <button
                type="button"
                onClick={handleCheck}
                disabled={selectedIds.length === 0}
                className="rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] disabled:bg-[#8A8181] disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Vérifier la phrase
              </button>
            </>
          ) : (
            <div className="ml-auto">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
              >
                {index + 1 >= items.length ? 'Voir les résultats' : 'Défi suivant'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function buildSessionItems(difficulty: Difficulty, focusRuleId: string | null): SentenceBuilderItem[] {
  if (focusRuleId) {
    const exact = SENTENCE_BUILDER_ITEMS.filter((item) => item.ruleId === focusRuleId);
    if (exact.length >= 4) return shuffle(exact).slice(0, 6);
    const fill = SENTENCE_BUILDER_ITEMS.filter((item) => item.ruleId !== focusRuleId && item.difficulty === difficulty);
    return shuffle([...exact, ...shuffle(fill).slice(0, Math.max(0, 6 - exact.length))]);
  }
  const byDiff = SENTENCE_BUILDER_ITEMS.filter((item) => item.difficulty === difficulty);
  return shuffle(byDiff).slice(0, 6);
}
