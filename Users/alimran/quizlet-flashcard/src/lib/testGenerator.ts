import { Card, TestQuestion } from './types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ========================
// Multiple Choice
// ========================

function generateMultipleChoice(card: Card, allCards: Card[]): TestQuestion {
  const distractors = shuffle(allCards.filter(c => c.id !== card.id))
    .slice(0, 3)
    .map(c => c.back);

  while (distractors.length < 3) {
    distractors.push('None of the above');
  }

  const options = shuffle([card.back, ...distractors]);

  return {
    id: generateId(),
    cardId: card.id,
    type: 'multiple-choice',
    question: card.front,
    correctAnswer: card.back,
    options,
  };
}

// ========================
// Written Question
// ========================

function generateWritten(card: Card): TestQuestion {
  return {
    id: generateId(),
    cardId: card.id,
    type: 'written',
    question: card.front,
    correctAnswer: card.back,
  };
}

// ========================
// True/False
// ========================

function generateTrueFalse(card: Card, allCards: Card[]): TestQuestion {
  const isTrue = Math.random() > 0.5;

  if (isTrue) {
    return {
      id: generateId(),
      cardId: card.id,
      type: 'true-false',
      question: `${card.front} → ${card.back}`,
      correctAnswer: 'True',
    };
  } else {
    const wrongCard = shuffle(allCards.filter(c => c.id !== card.id))[0];
    const wrongDef = wrongCard ? wrongCard.back : 'undefined';
    return {
      id: generateId(),
      cardId: card.id,
      type: 'true-false',
      question: `${card.front} → ${wrongDef}`,
      correctAnswer: 'False',
    };
  }
}

// ========================
// Mixed Test
// ========================

export function generateMixedTest(cards: Card[], count: number): TestQuestion[] {
  if (cards.length < 2) return [];

  const selected = shuffle(cards).slice(0, Math.min(count, cards.length));
  const questions: TestQuestion[] = [];

  const typeDistribution: Array<'multiple-choice' | 'written' | 'true-false'> = [];
  const third = Math.floor(selected.length / 3);
  for (let i = 0; i < third; i++) typeDistribution.push('multiple-choice');
  for (let i = 0; i < third; i++) typeDistribution.push('written');
  while (typeDistribution.length < selected.length) typeDistribution.push('true-false');
  const shuffledTypes = shuffle(typeDistribution);

  for (let i = 0; i < selected.length; i++) {
    const card = selected[i];
    const type = shuffledTypes[i];

    if (type === 'multiple-choice') {
      questions.push(generateMultipleChoice(card, cards));
    } else if (type === 'written') {
      questions.push(generateWritten(card));
    } else {
      questions.push(generateTrueFalse(card, cards));
    }
  }

  return questions;
}

// ========================
// Answer Checking
// ========================

export function checkWrittenAnswer(userAnswer: string, correctAnswer: string): boolean {
  const normalize = (s: string) =>
    s.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');

  const ua = normalize(userAnswer);
  const ca = normalize(correctAnswer);

  if (!ua) return false;
  if (ua === ca) return true;
  if (ua.includes(ca) || ca.includes(ua)) return true;

  // Word overlap check
  const userWords = new Set(ua.split(' '));
  const correctWords = new Set(ca.split(' '));
  let overlap = 0;
  userWords.forEach(w => { if (correctWords.has(w)) overlap++; });
  const similarity = overlap / Math.max(userWords.size, correctWords.size);

  return similarity >= 0.7;
}