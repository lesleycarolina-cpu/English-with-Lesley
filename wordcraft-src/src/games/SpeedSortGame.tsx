import { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { Difficulty, SortDeck } from '../types';
import { SORT_DECKS } from '../data/vocabularyData';
import { GameHud } from '../components/GameHud';
import { RoundSummary, SummaryLine } from '../components/RoundSummary';
import { playComplete, playCorrect, playWrong } from '../utils/sound';
import { formatDifficultyFr, shuffle } from '../utils/storage';

interface SpeedSortGameProps {
  initialDifficulty: Difficulty;
  soundEnabled: boolean;
  previousBest: number;
  onToggleSound: () => void;
  onComplete: (result: {
    difficulty: Difficulty;
    score: number;
    correct: number;
    total: number;
    xpEarned: number;
  }) => void;
  onExit: () => void;
}

export function SpeedSortGame({
  initialDifficulty,
  soundEnabled,
  previousBest,
  onToggleSound,
  onComplete,
  onExit,
}: SpeedSortGameProps) {
  const defaultDeck =
    SORT_DECKS.find((d) => d.difficulty === initialDifficulty) ?? SORT_DECKS[0];

  const [phase, setPhase] = useState<'title' | 'playing' | 'summary'>('title');
  const [selectedDeckId, setSelectedDeckId] = useState(defaultDeck.id);
  const [timedMode, setTimedMode] = useState(false);
  const [deck, setDeck] = useState<SortDeck>(defaultDeck);
  const [cards, setCards] = useState(defaultDeck.cards);
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    chosenBin: string;
    tip: string;
  } | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [results, setResults] = useState<{ prompt: string; detail: string; correct: boolean }[]>([]);
  const [xpEarned, setXpEarned] = useState(0);

  const currentCard = cards[index];

  function startSession(targetDeck: SortDeck, useTimer: boolean) {
    setDeck(targetDeck);
    setCards(shuffle(targetDeck.cards));
    setIndex(0);
    setFeedback(null);
    setScore(0);
    setCombo(0);
    setResults([]);
    setXpEarned(0);
    setSecondsLeft(useTimer ? 45 : null);
    setPhase('playing');
  }

  function finishRound(finalResults: { prompt: string; detail: string; correct: boolean }[], finalScore: number) {
    const correctCount = finalResults.filter((r) => r.correct).length;
    const earned = 25 + correctCount * 12 + (timedMode ? 15 : 0);
    setXpEarned(earned);
    playComplete(soundEnabled);
    onComplete({
      difficulty: deck.difficulty,
      score: finalScore,
      correct: correctCount,
      total: cards.length,
      xpEarned: earned,
    });
    setPhase('summary');
  }

  useEffect(() => {
    if (phase !== 'playing' || !timedMode || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      finishRound(results, score);
      return;
    }
    const id = window.setTimeout(() => setSecondsLeft((s) => (s !== null ? s - 1 : null)), 1000);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, timedMode, secondsLeft]);

  function handleSort(binId: string) {
    if (!currentCard || feedback) return;
    const isCorrect = binId === currentCard.correctBin;
    const binLabel = deck.bins.find((b) => b.id === currentCard.correctBin)?.label ?? '';

    let nextScore = score;
    if (isCorrect) {
      playCorrect(soundEnabled);
      const nextCombo = combo + 1;
      nextScore = score + 80 + Math.min(40, (nextCombo - 1) * 10);
      setScore(nextScore);
      setCombo(nextCombo);
    } else {
      playWrong(soundEnabled);
      setCombo(0);
    }

    const nextResults = [
      ...results,
      { prompt: currentCard.prompt, detail: `${binLabel} — ${currentCard.tip}`, correct: isCorrect },
    ];
    setResults(nextResults);
    setFeedback({ correct: isCorrect, chosenBin: binId, tip: currentCard.tip });
  }

  function handleNext() {
    if (index + 1 >= cards.length) {
      finishRound(results, score);
      return;
    }
    setIndex((i) => i + 1);
    setFeedback(null);
  }

  useEffect(() => {
    if (phase !== 'playing') return;
    function onKeyDown(e: KeyboardEvent) {
      if (feedback && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
        return;
      }
      if (!feedback) {
        if (e.key === '1' || (e.key === 'ArrowLeft' && deck.bins.length >= 2)) {
          e.preventDefault();
          handleSort(deck.bins[0].id);
        } else if (e.key === '2' || (e.key === 'ArrowRight' && deck.bins.length === 2)) {
          e.preventDefault();
          handleSort(deck.bins[1].id);
        } else if (e.key === 'ArrowDown' && deck.bins.length === 3) {
          e.preventDefault();
          handleSort(deck.bins[1].id);
        } else if ((e.key === '3' || e.key === 'ArrowRight') && deck.bins.length === 3) {
          e.preventDefault();
          handleSort(deck.bins[2].id);
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (phase === 'title') {
    const activeDeck = SORT_DECKS.find((d) => d.id === selectedDeckId) ?? SORT_DECKS[0];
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
          <div className="text-xs font-medium text-[#443E3E] mb-2">Réflexes &amp; tri</div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
            Tri rapide
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#443E3E]">
            Développez vos réflexes grammaticaux en classant chaque carte dans le bon bac. Jouez tranquillement ou activez le défi chrono 45 secondes.
          </p>

          <div className="mt-6">
            <div className="text-xs font-medium text-[#443E3E] mb-2.5">Choisir un paquet</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {SORT_DECKS.map((d) => {
                const isActive = d.id === selectedDeckId;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDeckId(d.id)}
                    className={`rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'border-[#0A6C61] bg-[#DDF6F3]'
                        : 'border-[#DDD5D4] bg-white hover:bg-[#F4F0EF]'
                    }`}
                  >
                    <div className="text-sm font-semibold text-[#1D1A1A]">{d.title}</div>
                    <div className="mt-0.5 text-xs text-[#443E3E]">
                      {formatDifficultyFr(d.difficulty)} <span aria-hidden="true">·</span> {d.cards.length} cartes
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between rounded-lg border border-[#DDD5D4] bg-[#F4F0EF] px-4 py-3">
            <div>
              <div className="text-sm font-medium text-[#1D1A1A]">Chrono 45 secondes</div>
              <div className="text-xs text-[#443E3E]">Défi de rapidité optionnel (+15 XP)</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={timedMode}
              onClick={() => setTimedMode((t) => !t)}
              className={`relative h-6 w-11 rounded-full transition-colors cursor-pointer ${
                timedMode ? 'bg-[#1D1A1A]' : 'bg-[#8A8181]'
              }`}
            >
              <span
                className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                  timedMode ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div className="mt-7 flex items-center gap-4">
            <button
              type="button"
              onClick={() => startSession(activeDeck, timedMode)}
              className="rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
            >
              Commencer le tri
            </button>
            <span className="text-xs text-[#443E3E]">Touches : 1, 2, 3 ou flèches</span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const lines: SummaryLine[] = results.map((r) => ({
      label: r.prompt,
      detail: r.detail,
      correct: r.correct,
    }));
    const correctCount = results.filter((r) => r.correct).length;
    return (
      <RoundSummary
        gameTitle={`Tri rapide · ${deck.title}`}
        difficulty={deck.difficulty}
        score={score}
        correct={correctCount}
        total={cards.length}
        xpEarned={xpEarned}
        lines={lines}
        isNewBest={score > previousBest && score > 0}
        onPlayAgain={() => startSession(deck, timedMode)}
        onBackToHub={onExit}
      />
    );
  }

  if (!currentCard) return null;

  return (
    <div className="mx-auto max-w-3xl animate-settle">
      <GameHud
        title={`Tri rapide · ${deck.title}`}
        currentIndex={index}
        totalItems={cards.length}
        score={score}
        combo={combo}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onExit={onExit}
        timerSeconds={secondsLeft}
      />

      <div className="rounded-xl border border-[#DDD5D4] bg-white p-6 sm:p-8">
        <div className="text-center text-xs text-[#443E3E] mb-6">{deck.instruction}</div>

        {/* Center Card */}
        <div
          key={currentCard.id}
          className={`mx-auto flex min-h-[168px] max-w-md flex-col items-center justify-center rounded-xl border p-8 text-center animate-tile-pop ${
            feedback
              ? feedback.correct
                ? 'border-[#1F6335] bg-[#1F6335]/5'
                : 'border-[#BF1B33] bg-[#BF1B33]/5 animate-shake'
              : 'border-[#8A8181] bg-[#F4F0EF]'
          }`}
        >
          <span className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
            {currentCard.prompt}
          </span>
          {currentCard.sublabel && (
            <span className="mt-2 font-mono text-xs text-[#443E3E]">{currentCard.sublabel}</span>
          )}
        </div>

        {/* Category Trays */}
        <div
          className={`mt-7 grid gap-3 ${
            deck.bins.length === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {deck.bins.map((bin, idx) => {
            const isCorrectBin = bin.id === currentCard.correctBin;
            const isChosen = feedback?.chosenBin === bin.id;
            let cls =
              'border-[#DDD5D4] bg-white hover:border-[#0A6C61] hover:bg-[#DDF6F3] cursor-pointer';
            if (feedback) {
              if (isCorrectBin) {
                cls = 'border-[#1F6335] bg-[#1F6335]/10 cursor-default';
              } else if (isChosen) {
                cls = 'border-[#BF1B33] bg-[#BF1B33]/10 cursor-default';
              } else {
                cls = 'border-[#DDD5D4] bg-[#F4F0EF] opacity-55 cursor-default';
              }
            }
            return (
              <button
                key={bin.id}
                type="button"
                disabled={!!feedback}
                onClick={() => handleSort(bin.id)}
                className={`rounded-lg border p-4 text-left transition-all ${cls}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-lg font-semibold text-[#1D1A1A]">
                    {bin.label}
                  </span>
                  <span className="font-mono text-xs text-[#6E6666]">{idx + 1}</span>
                </div>
                <div className="mt-1 text-xs text-[#443E3E]">{bin.hint}</div>
              </button>
            );
          })}
        </div>

        {/* Instant Tip */}
        {feedback && (
          <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#DDD5D4] pt-5 animate-settle">
            <div className="flex items-start gap-2.5 text-sm">
              {feedback.correct ? (
                <CheckCircle2 className="h-5 w-5 text-[#1F6335] shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <XCircle className="h-5 w-5 text-[#BF1B33] shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <span className={`font-semibold ${feedback.correct ? 'text-[#173F23]' : 'text-[#8F1226]'}`}>
                  {feedback.correct ? 'Exact ! ' : 'À retenir : '}
                </span>
                <span className="text-[#3A3434]">{feedback.tip}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1D1A1A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {index + 1 >= cards.length ? 'Voir les résultats' : 'Carte suivante'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
