import type { AppState, Grade, SessionResult, TopicStats } from '../types';

const APP_STATE_KEY = 'cslp.app-state.v1';

const emptyState = (): AppState => ({
  topicStats: {},
  sessionsCompleted: 0,
  totalQuestions: 0,
  totalCorrect: 0,
  streak: {
    current: 0,
    best: 0,
    lastSessionDate: null,
  },
});

const gradeIsCorrect = (grade: Grade): boolean => grade === 'good' || grade === 'easy';

const toISODate = (date: Date): string => date.toISOString().slice(0, 10);

const dayDifference = (fromIso: string, toIso: string): number => {
  const from = new Date(`${fromIso}T00:00:00Z`);
  const to = new Date(`${toIso}T00:00:00Z`);
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
};

export const loadState = (): AppState => {
  const raw = localStorage.getItem(APP_STATE_KEY);
  if (!raw) {
    return emptyState();
  }

  try {
    const parsed = JSON.parse(raw) as AppState;
    return {
      ...emptyState(),
      ...parsed,
      streak: {
        ...emptyState().streak,
        ...(parsed.streak ?? {}),
      },
      topicStats: parsed.topicStats ?? {},
    };
  } catch {
    return emptyState();
  }
};

export const saveState = (state: AppState): void => {
  localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
};

const getTopicStats = (state: AppState, topic: string): TopicStats =>
  state.topicStats[topic] ?? { attempts: 0, correct: 0 };

export const applySessionResults = (state: AppState, results: SessionResult[]): AppState => {
  const next: AppState = JSON.parse(JSON.stringify(state));

  for (const result of results) {
    const topicStats = getTopicStats(next, result.topic);
    topicStats.attempts += 1;
    if (gradeIsCorrect(result.grade)) {
      topicStats.correct += 1;
      next.totalCorrect += 1;
    }
    next.topicStats[result.topic] = topicStats;
    next.totalQuestions += 1;
  }

  next.sessionsCompleted += 1;

  const today = toISODate(new Date());
  const lastDate = next.streak.lastSessionDate;

  if (lastDate === null) {
    next.streak.current = 1;
  } else {
    const diff = dayDifference(lastDate, today);
    if (diff === 1) {
      next.streak.current += 1;
    } else if (diff > 1) {
      next.streak.current = 1;
    }
  }

  if (next.streak.current > next.streak.best) {
    next.streak.best = next.streak.current;
  }

  next.streak.lastSessionDate = today;
  return next;
};

export const accuracyForTopic = (stats: TopicStats): number => {
  if (stats.attempts === 0) {
    return 0;
  }

  return stats.correct / stats.attempts;
};

export const weakestTopics = (state: AppState, limit = 5): Array<{ topic: string; accuracy: number; attempts: number }> =>
  Object.entries(state.topicStats)
    .filter(([, stats]) => stats.attempts >= 3)
    .map(([topic, stats]) => ({
      topic,
      accuracy: accuracyForTopic(stats),
      attempts: stats.attempts,
    }))
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, limit);

export const resetState = (): void => {
  localStorage.removeItem(APP_STATE_KEY);
};
