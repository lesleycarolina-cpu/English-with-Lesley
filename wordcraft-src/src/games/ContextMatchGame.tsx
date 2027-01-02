import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Bookmark,
  Volume2,
  ArrowRight,
  Scissors,
} from 'lucide-react';
import { ContextMatchItem, Difficulty } from '../types';
import { CONTEXT_MATCH_ITEMS, VOCAB_WORDS } from '../data/vocabularyData';
import { GameHud } from '../components/GameHud';
import { RoundSummary, SummaryLine } from '../components/RoundSummary';
import { canSpeak, playComplete, playCorrect, playTap, playWrong, speakWord } from '../utils/sound';
import { formatDifficultyFr, shuffle } from '../utils/storage';

interface ContextMatchGameProps {
  initialDifficulty: Difficulty;
  savedWordIds: string[];
  soundEnabled: boolean;
  previousBest: number;
  onToggleSaveWord: (wordId: string) => void;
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

export function ContextMatchGame({
  initialDifficulty,
  savedWordIds,
  soundEnabled,
  previousBest,
  onToggleSaveWord,
  onToggleSound,
  onComplete,
  onExit,
}: ContextMatchGameProps) {
  const [phase, setPhase] = useState<'title' | 'playing' | 'summary'>('title');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty);
  const [items, setItems] = useState<ContextMatchItem[]>([]);
  const [index, setIndex] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [results, setResults] = useState<{ word: string; def: string; correct: boolean }[]>([]);
  const [xpEarned, setXpEarned] = useState(0);

  const currentItem = items[index];
  const wordMeta = useMemo(
    () => VOCAB_WORDS.find((w) => w.id === currentItem?.wordId) ?? null,
    [currentItem]
  );

  function startSession(diff: Difficulty) {
    const next = shuffle(CONTEXT_MATCH_ITEMS.filter((i) => i.difficulty === diff)).slice(0, 6);
    setDifficulty(diff);
    setItems(next);
    setIndex(0);
    setOptions(next[0] ? shuffle(next[0].options) : []);
    setEliminated([]);
    setPicked(null);
    setScore(0);
    setCombo(0);
    setResults([]);
    setXpEarned(0);
    setPhase('playing');
  }

  function handleFiftyFifty() {
    if (!currentItem || picked || eliminated.length > 0) return;
    const wrongOpts = shuffle(options.filter((o) => o !== currentItem.correctWord));
    playTap(soundEnabled);
    setEliminated(wrongOpts.slice(0, 2));
  }

  function handlePick(option: string) {
    if (!currentItem || picked || eliminated.includes(option)) return;
    setPicked(option);
    const isCorrect = option === currentItem.correctWord;
    if (isCorrect) {
      playCorrect(soundEnabled);
      const nextCombo = combo + 1;
      const pts = (eliminated.length > 0 ? 75 : 100) + Math.min(30, (nextCombo - 1) * 10);
      setScore((s) => s + pts);
      setCombo(nextCombo);
    } else {
      playWrong(soundEnabled);
      setCombo(0);
    }

    const def = VOCAB_WORDS.find((w) => w.id === currentItem.wordId)?.definition ?? '';
    setResults((prev) => [
      ...prev,
      { word: currentItem.correctWord, def, correct: isCorrect },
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
      });
      setPhase('summary');
      return;
    }
    const nextIdx = index + 1;
    setIndex(nextIdx);
    setOptions(shuffle(items[nextIdx].options));
    setEliminated([]);
    setPicked(null);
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
          <div className="text-xs font-medium text-[#443E3E] mb-2">Vocabulaire &amp; nuance</div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
            Mot juste
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#443E3E]">
            Lisez des phrases naturelles et choisissez le mot ou l’expression qui correspond le mieux au sens et au ton. Ajoutez les mots nouveaux à votre lexique en un clic.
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
            <li>Cliquez sur une réponse (ou tapez 1–4) pour compléter la phrase.</li>
            <li>Utilisez l’indice 50/50 pour éliminer deux intrus.</li>
            <li>Écoutez la prononciation et sauvegardez vos mots favoris.</li>
          </ul>

          <div className="mt-7 flex items-center gap-4">
            <button
              type="button"
              onClick={() => startSession(difficulty)}
              className="rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
            >
              Commencer
            </button>
            <span className="text-xs text-[#443E3E] font-mono tabular-nums">6 phrases</span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const lines: SummaryLine[] = results.map((r) => ({
      label: r.word,
      detail: r.def,
      correct: r.correct,
    }));
    const correctCount = results.filter((r) => r.correct).length;
    return (
      <RoundSummary
        gameTitle="Mot juste"
        difficulty={difficulty}
        score={score}
        correct={correctCount}
        total={items.length}
        xpEarned={xpEarned}
        lines={lines}
        isNewBest={score > previousBest && score > 0}
        onPlayAgain={() => startSession(difficulty)}
        onBackToHub={onExit}
      />
    );
  }

  if (!currentItem) return null;
  const isSaved = wordMeta ? savedWordIds.includes(wordMeta.id) : false;

  return (
    <div className="mx-auto max-w-3xl animate-settle">
      <GameHud
        title="Mot juste"
        currentIndex={index}
        totalItems={items.length}
        score={score}
        combo={combo}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />

      <div className="rounded-xl border border-[#DDD5D4] bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 text-xs text-[#443E3E] mb-4">
          <span>
            {wordMeta?.category ?? 'Vocabulaire'} <span aria-hidden="true">·</span>{' '}
            {formatDifficultyFr(currentItem.difficulty)}
          </span>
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

        {/* Sentence with blank */}
        <p className="font-display text-2xl sm:text-[28px] leading-[1.45] text-[#1D1A1A]">
          {currentItem.sentenceBefore}{' '}
          <span
            className={`inline-block min-w-[120px] border-b-2 px-2 pb-0.5 text-center font-sans text-xl sm:text-2xl font-semibold transition-colors ${
              !picked
                ? 'border-[#0A6C61] text-[#0A6C61] bg-[#DDF6F3] rounded-t'
                : picked === currentItem.correctWord
                  ? 'border-[#1F6335] text-[#1F6335]'
                  : 'border-[#BF1B33] text-[#BF1B33]'
            }`}
          >
            {picked ? currentItem.correctWord : '_______'}
          </span>{' '}
          {currentItem.sentenceAfter}
        </p>

        {/* Options */}
        <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {options.map((opt, idx) => {
            const isElim = eliminated.includes(opt);
            const isChosen = picked === opt;
            const isAnswer = opt === currentItem.correctWord;

            let cls =
              'border-[#DDD5D4] bg-white text-[#1D1A1A] hover:border-[#0A6C61] hover:bg-[#DDF6F3] cursor-pointer';
            if (isElim) {
              cls = 'border-[#DDD5D4] bg-[#F4F0EF] text-[#6E6666] line-through cursor-not-allowed';
            }
            if (picked) {
              if (isAnswer) {
                cls = 'border-[#1F6335] bg-[#1F6335]/10 text-[#173F23] cursor-default';
              } else if (isChosen) {
                cls = 'border-[#BF1B33] bg-[#BF1B33]/10 text-[#8F1226] cursor-default';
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
                {picked && isAnswer && (
                  <CheckCircle2 className="h-4 w-4 text-[#1F6335] shrink-0" aria-hidden="true" />
                )}
                {picked && isChosen && !isAnswer && (
                  <XCircle className="h-4 w-4 text-[#BF1B33] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {/* Mini Dictionary Card on Reveal */}
        {picked && wordMeta && (
          <div className="mt-6 rounded-lg border border-[#DDD5D4] bg-[#F4F0EF] p-5 animate-settle">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <span className="font-display text-xl font-semibold text-[#1D1A1A]">
                    {wordMeta.word}
                  </span>
                  <span className="font-mono text-xs text-[#443E3E]">{wordMeta.pronunciation}</span>
                  <span className="text-xs italic text-[#443E3E]">{wordMeta.partOfSpeech}</span>
                </div>
                <p className="mt-1.5 text-sm text-[#3A3434] leading-relaxed">{wordMeta.definition}</p>
                <p className="mt-1 text-xs text-[#3A3434]">{currentItem.explanation}</p>
                <p className="mt-1.5 text-xs text-[#443E3E]">
                  Synonyme : <span className="font-medium text-[#1D1A1A]">{wordMeta.synonym}</span>
                  <span aria-hidden="true"> · </span>
                  Exemple : <span className="italic">« {wordMeta.example} »</span>
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {canSpeak() && (
                  <button
                    type="button"
                    onClick={() => speakWord(wordMeta.word)}
                    aria-label={`Prononcer ${wordMeta.word}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#DDD5D4] bg-white text-[#443E3E] hover:text-[#1D1A1A] cursor-pointer"
                  >
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onToggleSaveWord(wordMeta.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-[#0A6C61] bg-[#DDF6F3] text-[#07524A]'
                      : 'border-[#DDD5D4] bg-white text-[#3A3434] hover:bg-[#F4F0EF]'
                  }`}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={isSaved ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  {isSaved ? 'Sauvegardé' : 'Sauvegarder'}
                </button>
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
