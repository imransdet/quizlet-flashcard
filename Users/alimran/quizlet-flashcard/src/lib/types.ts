export interface Card {
  id: string;
  front: string;
  back: string;
  masteryScore: number; // 0-100
  lastPracticed: string | null;
  timesCorrect: number;
  timesIncorrect: number;
  createdAt: string;
}

export interface Deck {
  id: string;
  name: string;
  description: string;
  cards: Card[];
  createdAt: string;
  updatedAt: string;
}

export interface UserStats {
  dailyStreak: number;
  lastStudyDate: string | null;
  totalStudySessions: number;
  deckStats: Record<string, {
    lastStudied: string | null;
    sessionsCompleted: number;
    bestScore: number;
  }>;
}

export interface TestQuestion {
  id: string;
  cardId: string;
  type: 'multiple-choice' | 'written' | 'true-false';
  question: string;
  correctAnswer: string;
  options?: string[];
}

export interface TestAnswer {
  cardId: string;
  questionType: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
}