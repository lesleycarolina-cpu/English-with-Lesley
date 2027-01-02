import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import {
  ContextMatchItem,
  Difficulty,
  GrammarDetectiveItem,
  GrammarQuizItem,
} from '../types';
import { GRAMMAR_DETECTIVE_ITEMS, GRAMMAR_QUIZ_ITEMS } from '../data/grammarData';
import { CONTEXT_MATCH_ITEMS } from '../data/vocabularyData';
import { GameHud } from '../components/GameHud';
import { RoundSummary, SummaryLine } from '../components/RoundSummary';
import { playComplete, playCorrect, playTap, playWrong } from '../utils/sound';
import { shuffle } from '../utils/storage';

type MixedItem =
  | { kind: 'gq'; data: GrammarQuizItem }
  | { kind: 'gd'; data: GrammarDetectiveItem }
  | { kind: 'cm'; data: ContextMatchItem };

interface QuickRoundGameProps {
  difficulty: Difficulty;
  soundEnabled: boolean;
  previousBest: number;
  onToggleSound: () => void;
  onComplete: (result: {
    score: number;
    correct: number;
    total: number;
    xpEarned: number;
    ruleResults: { ruleId: string; correct: boolean }[];
  }) => void;
  onExit: () => void;
}

function buildQuickRound(diff: Difficulty): MixedItem[] {
  const gq = shuffle(GRAMMAR_QUIZ_ITEMS.filter((i) => i.difficulty === diff)).slice(0, 2);
  const gd = shuffle(GRAMMAR_DETECTIVE_ITEMS.filter((i) => i.difficulty === diff)).slice(0, 2);
  const cm = shuffle(CONTEXT_MATCH_ITEMS.filter((i) => i.difficulty === diff)).slice(0, 2);
  return shuffle([
    ...gq.map((data): MixedItem => ({ kind: 'gq', data })),
    ...gd.map((data): MixedItem => ({ kind: 'gd', data })),
    ...cm.map((data): MixedItem => ({ kind: 'cm', data })),
  ]);
}

export function QuickRoundGame({
  difficulty,
  soundEnabled,
  previousBest,
  onToggleSound,
  onComplete,
  onExit,
}: QuickRoundGameProps) {
  const [items, setItems] = useState<MixedItem[]>(() => buildQuickRound(difficulty));
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [done, setDone] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [results, setResults] = useState<
    { label: string; detail: string; correct: boolean; ruleId?: string }[]
  >([]);

  const [gqPicked, setGqPicked] = useState<string | null>(null);
  const [gdSpot, setGdSpot] = useState(false);
  const [gdWrongSegs, setGdWrongSegs] = useState<number[]>([]);
  const [answered, setAnswered] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [cmPicked, setCmPicked] = useState<string | null>(null);
  const [gdPickedFix, setGdPickedFix] = useState<string | null>(null);

  const current = items[index];

  const gqOptions = useMemo(() => {
    if (current?.kind !== 'gq') return [];
    return shuffle(current.data.options);
  }, [current]);

  const gdFixOptions = useMemo(() => {
    if (current?.kind !== 'gd') return [];
    return shuffle(current.data.fixOptions);
  }, [current]);

  const cmOptions = useMemo(() => {
    if (current?.kind !== 'cm') return [];
    return shuffle(current.data.options);
  }, [current]);

  function resetQuestionState() {
    setGqPicked(null);
    setGdSpot(false);
    setGdWrongSegs([]);
    setAnswered('idle');
    setCmPicked(null);
    setGdPickedFix(null);
  }

  function recordOutcome(correct: boolean, label: string, detail: string, ruleId?: string) {
    if (correct) {
      playCorrect(soundEnabled);
      const nextCombo = combo + 1;
      setScore((s) => s + 100 + Math.min(30, (nextCombo - 1) * 10));
      setCombo(nextCombo);
      setAnswered('correct');
    } else {
      playWrong(soundEnabled);
      setCombo(0);
      setAnswered('wrong');
    }
    setResults((prev) => [...prev, { label, detail, correct, ruleId }]);
  }

  function handleNext() {
    if (index + 1 >= items.length) {
      const correctCount = results.filter((r) => r.correct).length;
      const accuracyBonus = correctCount / items.length >= 0.8 ? 30 : 0;
      const earned = 35 + correctCount * 15 + accuracyBonus;
      setXpEarned(earned);
      playComplete(soundEnabled);
      onComplete({
        score,
        correct: correctCount,
        total: items.length,
        xpEarned: earned,
        ruleResults: results
          .filter((r) => r.ruleId)
          .map((r) => ({ ruleId: r.ruleId!, correct: r.correct })),
      });
      setDone(true);
      return;
    }
    setIndex((i) => i + 1);
    resetQuestionState();
  }

  function handleRestart() {
    setItems(buildQuickRound(difficulty));
    setIndex(0);
    setScore(0);
    setCombo(0);
    setDone(false);
    setResults([]);
    setXpEarned(0);
    resetQuestionState();
  }

  if (done) {
    const lines: SummaryLine[] = results.map((r) => ({
      label: r.label,
      detail: r.detail,
      correct: r.correct,
    }));
    const correctCount = results.filter((r) => r.correct).length;
    return (
      <RoundSummary
        gameTitle="Partie rapide"
        difficulty="mixed"
        score={score}
        correct={correctCount}
        total={items.length}
        xpEarned={xpEarned}
        lines={lines}
        isNewBest={score > previousBest && score > 0}
        onPlayAgain={handleRestart}
        onBackToHub={onExit}
      />
    );
  }

  if (!current) return null;

  return (
    <div className="mx-auto max-w-3xl animate-settle">
      <GameHud
        title="Partie rapide"
        currentIndex={index}
        totalItems={items.length}
        score={score}
        combo={combo}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onExit={onExit}
      />

      <div className="rounded-xl border border-[#DDD5D4] bg-white p-6 sm:p-8">
        {current.kind === 'gq' && (
          <div>
            <div className="text-xs text-[#443E3E] mb-3">
              Quiz à trous <span aria-hidden="true">·</span> {current.data.category}
            </div>
            <p className="font-display text-2xl sm:text-[26px] leading-snug text-[#1D1A1A]">
              {current.data.sentenceBefore}{' '}
              <span className="inline-block min-w-[100px] border-b-2 border-[#0A6C61] px-2 text-center font-sans text-xl font-semibold text-[#0A6C61]">
                {gqPicked ? current.data.correctAnswer : '______'}
              </span>{' '}
              {current.data.sentenceAfter}
            </p>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {gqOptions.map((opt) => {
                const isAnswer = opt === current.data.correctAnswer;
                const isChosen = gqPicked === opt;
                let cls = 'border-[#DDD5D4] bg-white text-[#1D1A1A] hover:border-[#0A6C61] hover:bg-[#DDF6F3] cursor-pointer';
                if (gqPicked) {
                  if (isAnswer) cls = 'border-[#1F6335] bg-[#1F6335]/10 text-[#173F23]';
                  else if (isChosen) cls = 'border-[#BF1B33] bg-[#BF1B33]/10 text-[#8F1226]';
                  else cls = 'border-[#DDD5D4] bg-[#F4F0EF] text-[#6E6666]';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={!!gqPicked}
                    onClick={() => {
                      setGqPicked(opt);
                      const ok = opt === current.data.correctAnswer;
                      recordOutcome(
                        ok,
                        `${current.data.sentenceBefore} ${current.data.correctAnswer} ${current.data.sentenceAfter}`,
                        'Quiz à trous',
                        current.data.ruleId
                      );
                    }}
                    className={`rounded-lg border px-5 py-3.5 text-left text-[15px] font-semibold transition-all ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {answered !== 'idle' && gqPicked && (
              <FeedbackStrip
                correct={answered === 'correct'}
                target={current.data.correctAnswer}
                explanation={
                  answered === 'correct'
                    ? current.data.correctExplanation
                    : current.data.wrongExplanation[gqPicked] ?? current.data.correctExplanation
                }
              />
            )}
          </div>
        )}

        {current.kind === 'gd' && (
          <div>
            <div className="text-xs text-[#443E3E] mb-3">
              Détective grammaire <span aria-hidden="true">·</span>{' '}
              <span className="font-semibold text-[#0A6C61]">
                {!gdSpot ? 'Cliquez sur l’erreur' : answered === 'idle' ? 'Choisissez la correction' : 'Corrigé'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-[#DDD5D4] bg-[#F4F0EF] p-5">
              {current.data.segments.map((seg, segIdx) => {
                const isWrong = gdWrongSegs.includes(segIdx);
                const isFound = seg.isError && gdSpot;
                let cls = 'border-[#DDD5D4] bg-white text-[#1D1A1A] hover:border-[#0A6C61] cursor-pointer';
                if (isWrong) cls = 'border-[#8A8181] bg-[#F4F0EF] text-[#443E3E] line-through';
                if (isFound && answered === 'idle') cls = 'border-[#8A5200] bg-[#FFF1C9] text-[#5F3900]';
                if (isFound && answered !== 'idle') {
                  cls =
                    answered === 'correct'
                      ? 'border-[#1F6335] bg-[#1F6335]/10 text-[#173F23]'
                      : 'border-[#BF1B33] bg-[#BF1B33]/10 text-[#8F1226]';
                }
                return (
                  <button
                    key={segIdx}
                    type="button"
                    disabled={gdSpot || isWrong}
                    onClick={() => {
                      if (seg.isError) {
                        playTap(soundEnabled);
                        setGdSpot(true);
                      } else {
                        playWrong(soundEnabled);
                        setGdWrongSegs((prev) => [...prev, segIdx]);
                      }
                    }}
                    className={`rounded-lg border px-4 py-2.5 font-display text-lg font-medium ${cls}`}
                  >
                    {answered !== 'idle' && seg.isError ? current.data.correctFix : seg.text}
                  </button>
                );
              })}
            </div>

            {gdSpot && answered === 'idle' && (
              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {gdFixOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setGdPickedFix(opt);
                      const ok = opt === current.data.correctFix && gdWrongSegs.length === 0;
                      recordOutcome(ok, current.data.correctedSentence, 'Détective grammaire', current.data.ruleId);
                    }}
                    className="rounded-lg border border-[#DDD5D4] bg-white px-4 py-3 text-sm font-semibold text-[#1D1A1A] hover:border-[#0A6C61] hover:bg-[#DDF6F3] cursor-pointer"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {answered !== 'idle' && (
              <FeedbackStrip
                correct={answered === 'correct'}
                target={
                  gdPickedFix === current.data.correctFix
                    ? current.data.correctedSentence
                    : `${current.data.correctFix} — ${current.data.correctedSentence}`
                }
                explanation={current.data.explanation}
              />
            )}
          </div>
        )}

        {current.kind === 'cm' && (
          <div>
            <div className="text-xs text-[#443E3E] mb-3">
              Mot juste <span aria-hidden="true">·</span> Vocabulaire
            </div>
            <p className="font-display text-2xl sm:text-[26px] leading-snug text-[#1D1A1A]">
              {current.data.sentenceBefore}{' '}
              <span className="inline-block min-w-[110px] border-b-2 border-[#0A6C61] px-2 text-center font-sans text-xl font-semibold text-[#0A6C61]">
                {cmPicked ? current.data.correctWord : '______'}
              </span>{' '}
              {current.data.sentenceAfter}
            </p>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {cmOptions.map((opt) => {
                const isAnswer = opt === current.data.correctWord;
                const isChosen = cmPicked === opt;
                let cls = 'border-[#DDD5D4] bg-white text-[#1D1A1A] hover:border-[#0A6C61] hover:bg-[#DDF6F3] cursor-pointer';
                if (cmPicked) {
                  if (isAnswer) cls = 'border-[#1F6335] bg-[#1F6335]/10 text-[#173F23]';
                  else if (isChosen) cls = 'border-[#BF1B33] bg-[#BF1B33]/10 text-[#8F1226]';
                  else cls = 'border-[#DDD5D4] bg-[#F4F0EF] text-[#6E6666]';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    disabled={!!cmPicked}
                    onClick={() => {
                      setCmPicked(opt);
                      recordOutcome(opt === current.data.correctWord, current.data.correctWord, 'Mot juste');
                    }}
                    className={`rounded-lg border px-5 py-3.5 text-left text-[15px] font-semibold transition-all ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {answered !== 'idle' && (
              <FeedbackStrip
                correct={answered === 'correct'}
                target={current.data.correctWord}
                explanation={current.data.explanation}
              />
            )}
          </div>
        )}

        {answered !== 'idle' && (
          <div className="mt-6 flex justify-end border-t border-[#DDD5D4] pt-5">
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] cursor-pointer"
            >
              {index + 1 >= items.length ? 'Voir les résultats' : 'Question suivante'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function FeedbackStrip({
  correct,
  target,
  explanation,
}: {
  correct: boolean;
  target: string;
  explanation: string;
}) {
  return (
    <div
      className={`mt-6 rounded-lg border p-4 animate-settle ${
        correct
          ? 'border-[#1F6335]/30 bg-[#1F6335]/5'
          : 'border-[#BF1B33]/30 bg-[#BF1B33]/5'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {correct ? (
          <CheckCircle2 className="h-5 w-5 text-[#1F6335] shrink-0 mt-0.5" aria-hidden="true" />
        ) : (
          <XCircle className="h-5 w-5 text-[#BF1B33] shrink-0 mt-0.5" aria-hidden="true" />
        )}
        <div>
          <div className={`text-sm font-semibold ${correct ? 'text-[#173F23]' : 'text-[#8F1226]'}`}>
            {correct ? 'Bonne réponse !' : `Réponse : ${target}`}
          </div>
          <p className="mt-1 text-sm text-[#3A3434] leading-relaxed">{explanation}</p>
        </div>
      </div>
    </div>
  );
}
