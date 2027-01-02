import { Difficulty, GameId, ProgressData, RoundRecord } from '../types';

const STORAGE_KEY = 'wordcraft_progress_fr_v1';

const EMPTY_STATS = {
  bestScore: 0,
  roundsPlayed: 0,
  correctAnswers: 0,
  totalAnswers: 0,
};

export function createInitialProgress(): ProgressData {
  return {
    xp: 0,
    currentStreak: 0,
    bestStreak: 0,
    lastPlayedDate: null,
    soundEnabled: true,
    savedWordIds: [],
    masteredWordIds: [],
    ruleHits: {},
    games: {
      'grammar-quiz': { ...EMPTY_STATS },
      'vocab-match': { ...EMPTY_STATS },
      'sentence-builder': { ...EMPTY_STATS },
      'grammar-detective': { ...EMPTY_STATS },
      'context-match': { ...EMPTY_STATS },
      'speed-sort': { ...EMPTY_STATS },
      'quick-round': { ...EMPTY_STATS },
    },
    history: [],
  };
}

export function loadProgress(): ProgressData {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<ProgressData>;
    const base = createInitialProgress();
    return {
      ...base,
      ...parsed,
      games: {
        ...base.games,
        ...(parsed.games ?? {}),
      },
      ruleHits: parsed.ruleHits ?? {},
      savedWordIds: Array.isArray(parsed.savedWordIds) ? parsed.savedWordIds : [],
      masteredWordIds: Array.isArray(parsed.masteredWordIds) ? parsed.masteredWordIds : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(data: ProgressData) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function getDateKey(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function recordRoundResult(
  prev: ProgressData,
  payload: {
    gameId: GameId;
    gameTitle: string;
    difficulty: Difficulty | 'mixed';
    score: number;
    correct: number;
    total: number;
    xpEarned: number;
    timeSeconds?: number;
    ruleResults?: { ruleId: string; correct: boolean }[];
  }
): ProgressData {
  const today = getDateKey();
  const yesterday = getDateKey(new Date(Date.now() - 86400000));

  let currentStreak = prev.currentStreak;
  if (prev.lastPlayedDate === today) {
    currentStreak = Math.max(1, currentStreak);
  } else if (prev.lastPlayedDate === yesterday) {
    currentStreak = currentStreak + 1;
  } else {
    currentStreak = 1;
  }

  const bestStreak = Math.max(prev.bestStreak, currentStreak);

  const prevGame = prev.games[payload.gameId] ?? { ...EMPTY_STATS };
  const nextBestTime =
    typeof payload.timeSeconds === 'number'
      ? prevGame.bestTimeSeconds
        ? Math.min(prevGame.bestTimeSeconds, payload.timeSeconds)
        : payload.timeSeconds
      : prevGame.bestTimeSeconds;

  const nextGame = {
    bestScore: Math.max(prevGame.bestScore, payload.score),
    bestTimeSeconds: nextBestTime,
    roundsPlayed: prevGame.roundsPlayed + 1,
    correctAnswers: prevGame.correctAnswers + payload.correct,
    totalAnswers: prevGame.totalAnswers + payload.total,
  };

  const nextRuleHits = { ...prev.ruleHits };
  if (payload.ruleResults) {
    for (const r of payload.ruleResults) {
      const existing = nextRuleHits[r.ruleId] ?? { correct: 0, total: 0 };
      nextRuleHits[r.ruleId] = {
        correct: existing.correct + (r.correct ? 1 : 0),
        total: existing.total + 1,
      };
    }
  }

  const record: RoundRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    gameId: payload.gameId,
    gameTitle: payload.gameTitle,
    difficulty: payload.difficulty,
    score: payload.score,
    correct: payload.correct,
    total: payload.total,
    xpEarned: payload.xpEarned,
    timestamp: Date.now(),
  };

  return {
    ...prev,
    xp: prev.xp + payload.xpEarned,
    currentStreak,
    bestStreak,
    lastPlayedDate: today,
    ruleHits: nextRuleHits,
    games: {
      ...prev.games,
      [payload.gameId]: nextGame,
    },
    history: [record, ...prev.history].slice(0, 20),
  };
}

export function getRankInfo(xp: number): {
  level: number;
  title: string;
  currentMin: number;
  nextMax: number;
  progressPct: number;
} {
  const tiers = [
    { min: 0, max: 200, title: 'Lecteur curieux' },
    { min: 200, max: 500, title: 'Correcteur attentif' },
    { min: 500, max: 950, title: 'Artisan des mots' },
    { min: 950, max: 1600, title: 'Styliste' },
    { min: 1600, max: 2500, title: 'Linguiste' },
    { min: 2500, max: 4000, title: 'Maître grammairien' },
  ];
  let idx = tiers.findIndex((t) => xp < t.max);
  if (idx === -1) idx = tiers.length - 1;
  const tier = tiers[idx];
  const span = Math.max(1, tier.max - tier.min);
  const progressPct = Math.min(100, Math.round(((xp - tier.min) / span) * 100));
  return {
    level: idx + 1,
    title: tier.title,
    currentMin: tier.min,
    nextMax: tier.max,
    progressPct,
  };
}

export function getOverallAccuracy(data: ProgressData): { correct: number; total: number; pct: number } {
  let correct = 0;
  let total = 0;
  for (const key of Object.keys(data.games) as GameId[]) {
    if (!data.games[key]) continue;
    correct += data.games[key].correctAnswers;
    total += data.games[key].totalAnswers;
  }
  return {
    correct,
    total,
    pct: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}

export function formatDifficultyFr(difficulty: Difficulty | 'mixed'): string {
  if (difficulty === 'beginner') return 'Débutant';
  if (difficulty === 'intermediate') return 'Intermédiaire';
  if (difficulty === 'advanced') return 'Avancé';
  return 'Mixte';
}

export function formatSeconds(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
