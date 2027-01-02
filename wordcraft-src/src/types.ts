export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type AppView = 'hub' | 'game' | 'guide' | 'words' | 'progress';

export type GameId =
  | 'grammar-quiz'
  | 'vocab-match'
  | 'sentence-builder'
  | 'grammar-detective'
  | 'context-match'
  | 'speed-sort'
  | 'quick-round';

export type RuleCategory =
  | 'Temps'
  | 'Structure'
  | 'Accords'
  | 'Prépositions et articles'
  | 'Conditionnels'
  | 'Choix de mots';

export interface GrammarRule {
  id: string;
  title: string;
  category: RuleCategory;
  difficulty: Difficulty;
  formula: string;
  summary: string;
  incorrectExample: string;
  correctExample: string;
  tip: string;
  practiceGame: 'grammar-quiz' | 'sentence-builder' | 'grammar-detective';
}

export interface GrammarQuizItem {
  id: string;
  difficulty: Difficulty;
  ruleId: string;
  category: RuleCategory;
  sentenceBefore: string;
  sentenceAfter: string;
  correctAnswer: string;
  options: string[];
  correctExplanation: string;
  wrongExplanation: Record<string, string>;
  frenchTranslation: string;
}

export interface VocabMatchPair {
  id: string;
  word: string;
  definition: string;
  difficulty: Difficulty;
  partOfSpeech: string;
  note?: string;
}

export interface SentenceBuilderItem {
  id: string;
  difficulty: Difficulty;
  ruleId: string;
  category: RuleCategory;
  prompt: string;
  pattern: string;
  words: string[];
  distractors?: string[];
  explanation: string;
}

export interface DetectiveSegment {
  text: string;
  isError?: boolean;
}

export interface GrammarDetectiveItem {
  id: string;
  difficulty: Difficulty;
  ruleId: string;
  category: RuleCategory;
  segments: DetectiveSegment[];
  fixOptions: string[];
  correctFix: string;
  correctedSentence: string;
  explanation: string;
}

export interface VocabWord {
  id: string;
  word: string;
  pronunciation: string;
  partOfSpeech: 'nom' | 'verbe' | 'adjectif' | 'adverbe' | 'expression';
  difficulty: Difficulty;
  definition: string;
  synonym: string;
  example: string;
  category: string;
}

export interface ContextMatchItem {
  id: string;
  wordId: string;
  difficulty: Difficulty;
  sentenceBefore: string;
  sentenceAfter: string;
  correctWord: string;
  options: string[];
  explanation: string;
}

export interface SortDeck {
  id: string;
  title: string;
  instruction: string;
  difficulty: Difficulty;
  bins: { id: string; label: string; hint: string }[];
  cards: {
    id: string;
    prompt: string;
    sublabel?: string;
    correctBin: string;
    tip: string;
  }[];
}

export interface RoundRecord {
  id: string;
  gameId: GameId;
  gameTitle: string;
  difficulty: Difficulty | 'mixed';
  score: number;
  correct: number;
  total: number;
  xpEarned: number;
  timestamp: number;
}

export interface GameStats {
  bestScore: number;
  bestTimeSeconds?: number;
  roundsPlayed: number;
  correctAnswers: number;
  totalAnswers: number;
}

export interface ProgressData {
  xp: number;
  currentStreak: number;
  bestStreak: number;
  lastPlayedDate: string | null;
  soundEnabled: boolean;
  savedWordIds: string[];
  masteredWordIds: string[];
  ruleHits: Record<string, { correct: number; total: number }>;
  games: Record<GameId, GameStats>;
  history: RoundRecord[];
}

export interface GameMeta {
  id: GameId;
  title: string;
  shortDesc: string;
  skillLabel: string;
  durationLabel: string;
  imageUrl?: string;
  accentHex: string;
  controlsHint: string;
  howToPlay: string[];
}
