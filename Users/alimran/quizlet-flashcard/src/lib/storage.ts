import { Deck, Card, UserStats } from './types';

const DECKS_KEY = 'flashmind_decks';
const STATS_KEY = 'flashmind_stats';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// ========================
// Deck Operations
// ========================

export function getDecks(): Deck[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(DECKS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export function getDeck(id: string): Deck | null {
  return getDecks().find(d => d.id === id) || null;
}

export function createDeck(name: string, description: string = ''): Deck {
  const deck: Deck = {
    id: generateId(),
    name,
    description,
    cards: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const decks = getDecks();
  decks.push(deck);
  saveDecks(decks);
  return deck;
}

export function updateDeck(id: string, updates: Partial<Pick<Deck, 'name' | 'description'>>): void {
  const decks = getDecks();
  const index = decks.findIndex(d => d.id === id);
  if (index !== -1) {
    decks[index] = { ...decks[index], ...updates, updatedAt: new Date().toISOString() };
    saveDecks(decks);
  }
}

export function deleteDeck(id: string): void {
  const decks = getDecks().filter(d => d.id !== id);
  saveDecks(decks);
}

// ========================
// Card Operations
// ========================

export function createCard(deckId: string, front: string, back: string): Card {
  const card: Card = {
    id: generateId(),
    front,
    back,
    masteryScore: 0,
    lastPracticed: null,
    timesCorrect: 0,
    timesIncorrect: 0,
    createdAt: new Date().toISOString(),
  };
  const decks = getDecks();
  const deck = decks.find(d => d.id === deckId);
  if (deck) {
    deck.cards.push(card);
    deck.updatedAt = new Date().toISOString();
    saveDecks(decks);
  }
  return card;
}

export function createCards(deckId: string, cardsData: { front: string; back: string }[]): void {
  const decks = getDecks();
  const deck = decks.find(d => d.id === deckId);
  if (!deck) return;
  for (const cd of cardsData) {
    const card: Card = {
      id: generateId(),
      front: cd.front,
      back: cd.back,
      masteryScore: 0,
      lastPracticed: null,
      timesCorrect: 0,
      timesIncorrect: 0,
      createdAt: new Date().toISOString(),
    };
    deck.cards.push(card);
  }
  deck.updatedAt = new Date().toISOString();
  saveDecks(decks);
}

export function updateCard(deckId: string, cardId: string, updates: Partial<Pick<Card, 'front' | 'back'>>): void {
  const decks = getDecks();
  const deck = decks.find(d => d.id === deckId);
  if (!deck) return;
  const card = deck.cards.find(c => c.id === cardId);
  if (card) {
    Object.assign(card, updates);
    deck.updatedAt = new Date().toISOString();
    saveDecks(decks);
  }
}

export function deleteCard(deckId: string, cardId: string): void {
  const decks = getDecks();
  const deck = decks.find(d => d.id === deckId);
  if (!deck) return;
  deck.cards = deck.cards.filter(c => c.id !== cardId);
  deck.updatedAt = new Date().toISOString();
  saveDecks(decks);
}

export function updateCardMastery(deckId: string, cardId: string, correct: boolean): void {
  const decks = getDecks();
  const deck = decks.find(d => d.id === deckId);
  if (!deck) return;
  const card = deck.cards.find(c => c.id === cardId);
  if (!card) return;
  if (correct) {
    card.timesCorrect++;
    card.masteryScore = Math.min(100, card.masteryScore + 15);
  } else {
    card.timesIncorrect++;
    card.masteryScore = Math.max(0, card.masteryScore - 10);
  }
  card.lastPracticed = new Date().toISOString();
  saveDecks(decks);
}

// ========================
// Bulk Import
// ========================

export function parseBulkImport(text: string): { front: string; back: string }[] {
  const lines = text.split('\n').filter(l => l.trim());
  const cards: { front: string; back: string }[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    let parts: string[] | null = null;
    if (trimmed.includes(';')) {
      parts = trimmed.split(';').map(s => s.trim());
    } else if (trimmed.includes('\t')) {
      parts = trimmed.split('\t').map(s => s.trim());
    } else if (trimmed.includes(',')) {
      parts = trimmed.split(',').map(s => s.trim());
    }
    if (parts && parts.length >= 2 && parts[0] && parts[1]) {
      cards.push({ front: parts[0], back: parts[1] });
    }
  }
  return cards;
}

// ========================
// Stats & Streaks
// ========================

export function getStats(): UserStats {
  if (typeof window === 'undefined') {
    return { dailyStreak: 0, lastStudyDate: null, totalStudySessions: 0, deckStats: {} };
  }
  try {
    const data = localStorage.getItem(STATS_KEY);
    if (data) return JSON.parse(data);
  } catch { /* empty */ }
  return { dailyStreak: 0, lastStudyDate: null, totalStudySessions: 0, deckStats: {} };
}

export function recordStudySession(deckId: string): void {
  const stats = getStats();
  const today = new Date().toISOString().split('T')[0];
  stats.totalStudySessions++;
  if (stats.lastStudyDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    stats.dailyStreak = stats.lastStudyDate === yesterday ? stats.dailyStreak + 1 : 1;
    stats.lastStudyDate = today;
  }
  if (!stats.deckStats[deckId]) {
    stats.deckStats[deckId] = { lastStudied: null, sessionsCompleted: 0, bestScore: 0 };
  }
  stats.deckStats[deckId].sessionsCompleted++;
  stats.deckStats[deckId].lastStudied = new Date().toISOString();
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

// ========================
// Utility
// ========================

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function saveDecks(decks: Deck[]): void {
  localStorage.setItem(DECKS_KEY, JSON.stringify(decks));
}