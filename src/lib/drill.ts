import { conceptQuestions } from '../data/questions';
import { generateSubnetQuestion } from './subnet';
import { accuracyForTopic } from './storage';
import type { AppState, CourseFilter, DrillQuestion } from '../types';

const randomInt = (min: number, max: number): number =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const shuffle = <T>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
};

const weightForQuestion = (state: AppState, topic: string): number => {
  const stats = state.topicStats[topic];
  if (!stats || stats.attempts < 2) {
    return 1.4;
  }

  const accuracy = accuracyForTopic(stats);
  if (accuracy < 0.5) {
    return 2.2;
  }
  if (accuracy < 0.75) {
    return 1.6;
  }
  return 0.9;
};

const weightedPickWithoutReplacement = (
  pool: DrillQuestion[],
  count: number,
  state: AppState
): DrillQuestion[] => {
  const available = [...pool];
  const picked: DrillQuestion[] = [];

  while (picked.length < count && available.length > 0) {
    const weighted = available.map((question) => ({
      question,
      weight: weightForQuestion(state, question.topic),
    }));

    const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
    const threshold = Math.random() * totalWeight;

    let running = 0;
    let selectedIndex = 0;

    for (let i = 0; i < weighted.length; i += 1) {
      running += weighted[i].weight;
      if (running >= threshold) {
        selectedIndex = i;
        break;
      }
    }

    picked.push(weighted[selectedIndex].question);
    available.splice(selectedIndex, 1);
  }

  return picked;
};

export interface DrillOptions {
  course: CourseFilter;
  minutes: number;
}

export const questionCountForMinutes = (minutes: number): number => {
  if (minutes <= 10) {
    return 8;
  }
  if (minutes <= 15) {
    return 10;
  }
  return 12;
};

export const buildSessionQuestions = (state: AppState, options: DrillOptions): DrillQuestion[] => {
  const total = questionCountForMinutes(options.minutes);

  const conceptPool = conceptQuestions.filter((question) =>
    options.course === 'all' ? true : question.course === options.course
  );

  const includeSubnet = options.course === 'all' || options.course === 'networking';
  const subnetCount = includeSubnet ? randomInt(2, 4) : 0;
  const conceptCount = Math.max(total - subnetCount, 0);

  const conceptSet = weightedPickWithoutReplacement(conceptPool, conceptCount, state);
  const subnetSet = Array.from({ length: subnetCount }, () => generateSubnetQuestion());

  return shuffle([...conceptSet, ...subnetSet]).slice(0, total);
};
