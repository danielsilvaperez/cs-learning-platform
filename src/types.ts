export type Course = 'networking' | 'databases';
export type CourseFilter = Course | 'all';

export type Grade = 'again' | 'hard' | 'good' | 'easy';

export interface ConceptQuestion {
  id: string;
  kind: 'concept';
  course: Course;
  topic: string;
  prompt: string;
  answer: string;
  explanation: string;
}

export interface SubnetQuestion {
  id: string;
  kind: 'subnet';
  course: 'networking';
  topic: 'Subnetting';
  prompt: string;
  answer: string;
  explanation: string;
}

export type DrillQuestion = ConceptQuestion | SubnetQuestion;

export interface TopicSheet {
  topic: string;
  course: Course;
  summary: string[];
  keyTerms: Array<{ term: string; definition: string }>;
  misconceptions: string[];
  practiceQuestions: Array<{ question: string; answer: string }>;
  miniLab: string[];
}

export interface TopicStats {
  attempts: number;
  correct: number;
}

export interface SessionResult {
  questionId: string;
  topic: string;
  course: Course;
  grade: Grade;
  correct: boolean;
}

export interface AppState {
  topicStats: Record<string, TopicStats>;
  sessionsCompleted: number;
  totalQuestions: number;
  totalCorrect: number;
  streak: {
    current: number;
    best: number;
    lastSessionDate: string | null;
  };
}
