import { useEffect, useState } from 'react';
import { AppView, Difficulty, GameId, GrammarRule, ProgressData } from './types';
import { TopBar } from './components/TopBar';
import { HubView } from './components/HubView';
import { GrammarGuideView } from './components/GrammarGuideView';
import { WordBankView } from './components/WordBankView';
import { ProgressView } from './components/ProgressView';
import { GrammarQuizGame } from './games/GrammarQuizGame';
import { VocabMatchGame } from './games/VocabMatchGame';
import { SentenceBuilderGame } from './games/SentenceBuilderGame';
import { GrammarDetectiveGame } from './games/GrammarDetectiveGame';
import { ContextMatchGame } from './games/ContextMatchGame';
import { SpeedSortGame } from './games/SpeedSortGame';
import { QuickRoundGame } from './games/QuickRoundGame';
import {
  createInitialProgress,
  loadProgress,
  recordRoundResult,
  saveProgress,
} from './utils/storage';

export default function App() {
  const [progress, setProgress] = useState<ProgressData>(() => loadProgress());
  const [view, setView] = useState<AppView>('hub');
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [focusRuleId, setFocusRuleId] = useState<string | null>(null);
  const [sessionSeed, setSessionSeed] = useState(0);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  function handleNavigate(next: AppView) {
    setView(next);
    if (next !== 'game') {
      setActiveGame(null);
      setFocusRuleId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectGame(id: GameId, ruleId: string | null = null) {
    setActiveGame(id);
    setFocusRuleId(ruleId);
    setSessionSeed((s) => s + 1);
    setView('game');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handlePracticeRule(rule: GrammarRule) {
    setDifficulty(rule.difficulty);
    handleSelectGame(rule.practiceGame, rule.id);
  }

  function handleToggleSound() {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }

  function handleToggleSaveWord(wordId: string) {
    setProgress((prev) => {
      const exists = prev.savedWordIds.includes(wordId);
      return {
        ...prev,
        savedWordIds: exists
          ? prev.savedWordIds.filter((id) => id !== wordId)
          : [...prev.savedWordIds, wordId],
      };
    });
  }

  function handleToggleMasteredWord(wordId: string) {
    setProgress((prev) => {
      const exists = prev.masteredWordIds.includes(wordId);
      return {
        ...prev,
        masteredWordIds: exists
          ? prev.masteredWordIds.filter((id) => id !== wordId)
          : [...prev.masteredWordIds, wordId],
      };
    });
  }

  function handleResetProgress() {
    const fresh = createInitialProgress();
    setProgress(fresh);
    saveProgress(fresh);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-[#111827]">
      <TopBar
        activeView={view}
        onNavigate={handleNavigate}
        onQuickRound={() => handleSelectGame('quick-round')}
      />

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-6 py-10">
        {view === 'hub' && (
          <HubView
            progress={progress}
            difficulty={difficulty}
            onChangeDifficulty={setDifficulty}
            onSelectGame={(id) => handleSelectGame(id)}
            onOpenGuide={() => handleNavigate('guide')}
            onOpenWords={() => handleNavigate('words')}
          />
        )}

        {view === 'guide' && <GrammarGuideView onPracticeRule={handlePracticeRule} />}

        {view === 'words' && (
          <WordBankView
            savedWordIds={progress.savedWordIds}
            masteredWordIds={progress.masteredWordIds}
            onToggleSave={handleToggleSaveWord}
            onToggleMastered={handleToggleMasteredWord}
          />
        )}

        {view === 'progress' && (
          <ProgressView progress={progress} onReset={handleResetProgress} />
        )}

        {view === 'game' && activeGame === 'grammar-quiz' && (
          <GrammarQuizGame
            key={`gq-${sessionSeed}`}
            initialDifficulty={difficulty}
            focusRuleId={focusRuleId}
            soundEnabled={progress.soundEnabled}
            previousBest={progress.games['grammar-quiz'].bestScore}
            onToggleSound={handleToggleSound}
            onExit={() => handleNavigate('hub')}
            onComplete={(res) =>
              setProgress((prev) =>
                recordRoundResult(prev, {
                  gameId: 'grammar-quiz',
                  gameTitle: 'Quiz à trous',
                  ...res,
                })
              )
            }
          />
        )}

        {view === 'game' && activeGame === 'vocab-match' && (
          <VocabMatchGame
            key={`vm-${sessionSeed}`}
            initialDifficulty={difficulty}
            soundEnabled={progress.soundEnabled}
            previousBest={progress.games['vocab-match'].bestScore}
            previousBestTime={progress.games['vocab-match'].bestTimeSeconds}
            onToggleSound={handleToggleSound}
            onExit={() => handleNavigate('hub')}
            onComplete={(res) =>
              setProgress((prev) =>
                recordRoundResult(prev, {
                  gameId: 'vocab-match',
                  gameTitle: 'Paires de mots',
                  ...res,
                })
              )
            }
          />
        )}

        {view === 'game' && activeGame === 'sentence-builder' && (
          <SentenceBuilderGame
            key={`sb-${sessionSeed}`}
            initialDifficulty={difficulty}
            focusRuleId={focusRuleId}
            soundEnabled={progress.soundEnabled}
            previousBest={progress.games['sentence-builder'].bestScore}
            onToggleSound={handleToggleSound}
            onExit={() => handleNavigate('hub')}
            onComplete={(res) =>
              setProgress((prev) =>
                recordRoundResult(prev, {
                  gameId: 'sentence-builder',
                  gameTitle: 'Phrases en puzzle',
                  ...res,
                })
              )
            }
          />
        )}

        {view === 'game' && activeGame === 'grammar-detective' && (
          <GrammarDetectiveGame
            key={`gd-${sessionSeed}`}
            initialDifficulty={difficulty}
            focusRuleId={focusRuleId}
            soundEnabled={progress.soundEnabled}
            previousBest={progress.games['grammar-detective'].bestScore}
            onToggleSound={handleToggleSound}
            onExit={() => handleNavigate('hub')}
            onComplete={(res) =>
              setProgress((prev) =>
                recordRoundResult(prev, {
                  gameId: 'grammar-detective',
                  gameTitle: 'Détective grammaire',
                  ...res,
                })
              )
            }
          />
        )}

        {view === 'game' && activeGame === 'context-match' && (
          <ContextMatchGame
            key={`cm-${sessionSeed}`}
            initialDifficulty={difficulty}
            savedWordIds={progress.savedWordIds}
            soundEnabled={progress.soundEnabled}
            previousBest={progress.games['context-match'].bestScore}
            onToggleSaveWord={handleToggleSaveWord}
            onToggleSound={handleToggleSound}
            onExit={() => handleNavigate('hub')}
            onComplete={(res) =>
              setProgress((prev) =>
                recordRoundResult(prev, {
                  gameId: 'context-match',
                  gameTitle: 'Mot juste',
                  ...res,
                })
              )
            }
          />
        )}

        {view === 'game' && activeGame === 'speed-sort' && (
          <SpeedSortGame
            key={`ss-${sessionSeed}`}
            initialDifficulty={difficulty}
            soundEnabled={progress.soundEnabled}
            previousBest={progress.games['speed-sort'].bestScore}
            onToggleSound={handleToggleSound}
            onExit={() => handleNavigate('hub')}
            onComplete={(res) =>
              setProgress((prev) =>
                recordRoundResult(prev, {
                  gameId: 'speed-sort',
                  gameTitle: 'Tri rapide',
                  ...res,
                })
              )
            }
          />
        )}

        {view === 'game' && activeGame === 'quick-round' && (
          <QuickRoundGame
            key={`qr-${sessionSeed}`}
            difficulty={difficulty}
            soundEnabled={progress.soundEnabled}
            previousBest={progress.games['quick-round'].bestScore}
            onToggleSound={handleToggleSound}
            onExit={() => handleNavigate('hub')}
            onComplete={(res) =>
              setProgress((prev) =>
                recordRoundResult(prev, {
                  gameId: 'quick-round',
                  gameTitle: 'Partie rapide',
                  difficulty: 'mixed',
                  ...res,
                })
              )
            }
          />
        )}
      </main>

      <footer className="border-t border-[#E2E6EC] bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-6 py-5 text-xs text-[#6B7280]">
          <span className="font-display text-sm font-semibold text-[#111827]">Wordcraft</span>
          <span>Votre progression est enregistrée localement dans votre navigateur.</span>
        </div>
      </footer>
    </div>
  );
}
