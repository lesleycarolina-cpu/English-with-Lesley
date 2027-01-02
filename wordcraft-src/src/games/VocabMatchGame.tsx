import { useEffect, useState } from 'react';
import { CheckCircle2, Volume2 } from 'lucide-react';
import { Difficulty, VocabMatchPair } from '../types';
import { VOCAB_MATCH_PAIRS } from '../data/vocabularyData';
import { GameHud } from '../components/GameHud';
import { RoundSummary, SummaryLine } from '../components/RoundSummary';
import { canSpeak, playComplete, playCorrect, playTap, playWrong, speakWord } from '../utils/sound';
import { formatDifficultyFr, formatSeconds, shuffle } from '../utils/storage';

interface MatchTile {
  uid: string;
  pairId: string;
  side: 'word' | 'def';
  label: string;
  sublabel?: string;
}

interface VocabMatchGameProps {
  initialDifficulty: Difficulty;
  soundEnabled: boolean;
  previousBest: number;
  previousBestTime?: number;
  onToggleSound: () => void;
  onComplete: (result: {
    difficulty: Difficulty;
    score: number;
    correct: number;
    total: number;
    timeSeconds: number;
    xpEarned: number;
  }) => void;
  onExit: () => void;
}

function buildTiles(pairs: VocabMatchPair[]): MatchTile[] {
  const tiles: MatchTile[] = [];
  for (const p of pairs) {
    tiles.push({
      uid: `${p.id}-w`,
      pairId: p.id,
      side: 'word',
      label: p.word,
      sublabel: p.partOfSpeech,
    });
    tiles.push({
      uid: `${p.id}-d`,
      pairId: p.id,
      side: 'def',
      label: p.definition,
    });
  }
  return shuffle(tiles);
}

export function VocabMatchGame({
  initialDifficulty,
  soundEnabled,
  previousBest,
  previousBestTime,
  onToggleSound,
  onComplete,
  onExit,
}: VocabMatchGameProps) {
  const [phase, setPhase] = useState<'title' | 'playing' | 'summary'>('title');
  const [difficulty, setDifficulty] = useState<Difficulty>(initialDifficulty);
  const [pairs, setPairs] = useState<VocabMatchPair[]>([]);
  const [tiles, setTiles] = useState<MatchTile[]>([]);
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [wrongPairUids, setWrongPairUids] = useState<string[]>([]);
  const [missedPairIds, setMissedPairIds] = useState<string[]>([]);
  const [lastTip, setLastTip] = useState<{ word: string; def: string; note?: string; ok: boolean } | null>(null);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);

  function startSession(diff: Difficulty) {
    const selectedPairs = VOCAB_MATCH_PAIRS.filter((p) => p.difficulty === diff);
    setDifficulty(diff);
    setPairs(selectedPairs);
    setTiles(buildTiles(selectedPairs));
    setSelectedUid(null);
    setMatchedPairIds([]);
    setWrongPairUids([]);
    setMissedPairIds([]);
    setLastTip(null);
    setMoves(0);
    setScore(0);
    setCombo(0);
    setElapsedSeconds(0);
    setXpEarned(0);
    setPhase('playing');
  }

  // Live stopwatch timer during play
  useEffect(() => {
    if (phase !== 'playing') return;
    const id = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  function handleTileClick(tile: MatchTile) {
    if (
      phase !== 'playing' ||
      matchedPairIds.includes(tile.pairId) ||
      wrongPairUids.length > 0
    ) {
      return;
    }

    if (selectedUid === tile.uid) {
      setSelectedUid(null);
      return;
    }

    if (!selectedUid) {
      playTap(soundEnabled);
      setSelectedUid(tile.uid);
      if (tile.side === 'word' && canSpeak()) {
        speakWord(tile.label);
      }
      return;
    }

    const first = tiles.find((t) => t.uid === selectedUid);
    if (!first) return;

    // If user clicks another tile of the same side, switch selection smoothly
    if (first.side === tile.side) {
      playTap(soundEnabled);
      setSelectedUid(tile.uid);
      if (tile.side === 'word' && canSpeak()) {
        speakWord(tile.label);
      }
      return;
    }

    const nextMoves = moves + 1;
    setMoves(nextMoves);

    if (first.pairId === tile.pairId) {
      // Match!
      playCorrect(soundEnabled);
      const nextCombo = combo + 1;
      const gained = 100 + Math.min(60, (nextCombo - 1) * 20);
      const nextScore = score + gained;
      const nextMatched = [...matchedPairIds, tile.pairId];
      const pairObj = pairs.find((p) => p.id === tile.pairId);

      setCombo(nextCombo);
      setScore(nextScore);
      setMatchedPairIds(nextMatched);
      setSelectedUid(null);
      if (pairObj) {
        setLastTip({
          word: pairObj.word,
          def: pairObj.definition,
          note: pairObj.note,
          ok: true,
        });
      }

      if (nextMatched.length === pairs.length) {
        const speedBonus = Math.max(0, 180 - elapsedSeconds * 2);
        const finalScore = nextScore + speedBonus;
        const cleanCount = pairs.filter((p) => !missedPairIds.includes(p.id)).length;
        const earned = 35 + cleanCount * 10 + (speedBonus > 60 ? 25 : 0);

        setScore(finalScore);
        setXpEarned(earned);
        playComplete(soundEnabled);
        onComplete({
          difficulty,
          score: finalScore,
          correct: cleanCount,
          total: pairs.length,
          timeSeconds: elapsedSeconds,
          xpEarned: earned,
        });
        window.setTimeout(() => setPhase('summary'), 450);
      }
    } else {
      // Mismatch!
      playWrong(soundEnabled);
      setCombo(0);
      setScore((s) => Math.max(0, s - 15));
      setWrongPairUids([first.uid, tile.uid]);
      setMissedPairIds((prev) =>
        prev.includes(first.pairId) ? prev : [...prev, first.pairId]
      );
      setLastTip({
        word: first.side === 'word' ? first.label : tile.label,
        def: 'Ce n’est pas la bonne paire — réessayez !',
        ok: false,
      });

      window.setTimeout(() => {
        setWrongPairUids([]);
        setSelectedUid(null);
      }, 520);
    }
  }

  if (phase === 'title') {
    const pairCount = VOCAB_MATCH_PAIRS.filter((p) => p.difficulty === difficulty).length;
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
          <div className="text-xs font-medium text-[#443E3E] mb-2">Mémoire &amp; rapidité</div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1A1A]">
            Paires de mots
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-[#443E3E]">
            Associez chaque mot anglais à sa définition française sur une grille interactive. Un chronomètre et un multiplicateur de série récompensent votre précision et votre rapidité.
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
            <li>Cliquez sur une carte mot anglais (fond blanc), puis sur sa définition française (fond gris clair).</li>
            <li>Enchaînez les paires sans erreur pour augmenter le bonus de série (+20 pts/combo).</li>
            <li>Plus vous terminez vite, plus le bonus chrono est élevé.</li>
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => startSession(difficulty)}
              className="rounded-lg bg-[#1D1A1A] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#3A3434] transition-colors cursor-pointer"
            >
              Lancer la grille
            </button>
            <span className="text-xs text-[#443E3E] font-mono tabular-nums">
              {pairCount} paires · {pairCount * 2} cartes
              {previousBestTime ? ` · Record : ${formatSeconds(previousBestTime)}` : ''}
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary') {
    const lines: SummaryLine[] = pairs.map((p) => ({
      label: `${p.word} — ${p.definition}`,
      detail: p.note ?? p.partOfSpeech,
      correct: !missedPairIds.includes(p.id),
    }));
    const cleanCount = pairs.filter((p) => !missedPairIds.includes(p.id)).length;
    return (
      <RoundSummary
        gameTitle="Paires de mots"
        difficulty={difficulty}
        score={score}
        correct={cleanCount}
        total={pairs.length}
        xpEarned={xpEarned}
        elapsedSeconds={elapsedSeconds}
        movesCount={moves}
        lines={lines}
        isNewBest={score > previousBest && score > 0}
        onPlayAgain={() => startSession(difficulty)}
        onBackToHub={onExit}
      />
    );
  }

  return (
    <div className="mx-auto max-w-4xl animate-settle">
      <GameHud
        title="Paires de mots"
        currentIndex={matchedPairIds.length}
        totalItems={pairs.length}
        score={score}
        combo={combo}
        soundEnabled={soundEnabled}
        onToggleSound={onToggleSound}
        onExit={onExit}
        elapsedSeconds={elapsedSeconds}
        extraStatLabel={`${moves} essais`}
      />

      <div className="rounded-xl border border-[#DDD5D4] bg-white p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#443E3E] mb-4">
          <span>
            Associez les <strong className="text-[#1D1A1A]">mots anglais</strong> aux{' '}
            <strong className="text-[#1D1A1A]">définitions françaises</strong>
          </span>
          <span className="font-mono tabular-nums">
            {pairs.length - matchedPairIds.length} paire(s) restante(s)
          </span>
        </div>

        {/* Interactive Matching Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {tiles.map((tile) => {
            const isMatched = matchedPairIds.includes(tile.pairId);
            const isSelected = selectedUid === tile.uid;
            const isWrong = wrongPairUids.includes(tile.uid);

            let cls =
              tile.side === 'word'
                ? 'border-[#8A8181] bg-white text-[#1D1A1A] hover:border-[#0A6C61] hover:bg-[#DDF6F3]'
                : 'border-[#DDD5D4] bg-[#F4F0EF] text-[#3A3434] hover:border-[#0A6C61] hover:bg-[#DDF6F3]';

            if (isSelected) {
              cls = 'border-[#0A6C61] bg-[#DDF6F3] text-[#1D1A1A] ring-2 ring-[#0A6C61]/25 scale-[1.01]';
            }
            if (isWrong) {
              cls = 'border-[#BF1B33] bg-[#BF1B33]/10 text-[#8F1226] animate-shake';
            }
            if (isMatched) {
              cls = 'border-[#1F6335]/40 bg-[#1F6335]/10 text-[#173F23] cursor-default opacity-80';
            }

            return (
              <button
                key={tile.uid}
                type="button"
                disabled={isMatched}
                onClick={() => handleTileClick(tile)}
                className={`relative flex min-h-[96px] flex-col items-center justify-center rounded-xl border p-3.5 text-center transition-all duration-150 cursor-pointer ${cls}`}
              >
                {tile.side === 'word' ? (
                  <>
                    <span className="font-display text-lg sm:text-xl font-semibold leading-tight">
                      {tile.label}
                    </span>
                    <span className="mt-1 text-[11px] italic text-[#443E3E]">
                      {tile.sublabel}
                    </span>
                  </>
                ) : (
                  <span className="text-xs sm:text-[13px] font-medium leading-snug">
                    {tile.label}
                  </span>
                )}

                {isMatched && (
                  <CheckCircle2
                    className="absolute right-2 top-2 h-4 w-4 text-[#1F6335]"
                    aria-hidden="true"
                  />
                )}
                {isMatched && tile.side === 'word' && canSpeak() && (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-label={`Écouter ${tile.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      speakWord(tile.label);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.stopPropagation();
                        speakWord(tile.label);
                      }
                    }}
                    className="absolute left-2 top-2 rounded p-0.5 text-[#173F23] hover:bg-[#1F6335]/15"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Live Feedback Strip */}
        <div className="mt-5 min-h-[52px] rounded-lg border border-[#DDD5D4] bg-[#F4F0EF] px-4 py-3 flex items-center justify-between gap-3 text-sm">
          {lastTip ? (
            <div className="flex flex-wrap items-baseline gap-2">
              <span
                className={`font-semibold ${lastTip.ok ? 'text-[#1F6335]' : 'text-[#BF1B33]'}`}
              >
                {lastTip.ok ? `Paire trouvée : ${lastTip.word}` : lastTip.word}
              </span>
              <span className="text-[#3A3434]">{lastTip.def}</span>
              {lastTip.note && (
                <span className="text-xs font-medium text-[#5F3900] bg-[#FFF1C9] px-2 py-0.5 rounded">
                  {lastTip.note}
                </span>
              )}
            </div>
          ) : (
            <span className="text-[#443E3E]">
              Sélectionnez une première carte pour démarrer la série.
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
