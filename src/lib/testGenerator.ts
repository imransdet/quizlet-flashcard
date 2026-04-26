import { Card, TestQuestion } from './types';

function gid(): string { return Date.now().toString(36) + Math.random().toString(36).substr(2, 9); }
function shuf<T>(a: T[]): T[] { const s=[...a]; for(let i=s.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s[i],s[j]]=[s[j],s[i]];} return s; }

function genMC(card: Card, all: Card[]): TestQuestion {
  const dist = shuf(all.filter(c => c.id !== card.id)).slice(0, 3).map(c => c.back);
  while (dist.length < 3) dist.push('None of the above');
  return { id: gid(), cardId: card.id, type: 'multiple-choice', question: card.front, correctAnswer: card.back, options: shuf([card.back, ...dist]) };
}

function genWritten(card: Card): TestQuestion {
  return { id: gid(), cardId: card.id, type: 'written', question: card.front, correctAnswer: card.back };
}

function genTF(card: Card, all: Card[]): TestQuestion {
  if (Math.random() > 0.5) return { id: gid(), cardId: card.id, type: 'true-false', question: card.front + ' → ' + card.back, correctAnswer: 'True' };
  const w = shuf(all.filter(c => c.id !== card.id))[0];
  return { id: gid(), cardId: card.id, type: 'true-false', question: card.front + ' → ' + (w ? w.back : 'undefined'), correctAnswer: 'False' };
}

export function generateMixedTest(cards: Card[], count: number): TestQuestion[] {
  if (cards.length < 2) return [];
  const sel = shuf(cards).slice(0, Math.min(count, cards.length));
  const qs: TestQuestion[] = [];
  const types: Array<'multiple-choice'|'written'|'true-false'> = [];
  const t = Math.floor(sel.length / 3);
  for (let i=0;i<t;i++) types.push('multiple-choice');
  for (let i=0;i<t;i++) types.push('written');
  while (types.length < sel.length) types.push('true-false');
  const st = shuf(types);
  for (let i=0;i<sel.length;i++) {
    if (st[i]==='multiple-choice') qs.push(genMC(sel[i], cards));
    else if (st[i]==='written') qs.push(genWritten(sel[i]));
    else qs.push(genTF(sel[i], cards));
  }
  return qs;
}

export function checkWrittenAnswer(userAnswer: string, correctAnswer: string): boolean {
  const n = (s: string) => s.trim().toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, ' ');
  const ua = n(userAnswer), ca = n(correctAnswer);
  if (!ua) return false;
  if (ua === ca) return true;
  if (ua.includes(ca) || ca.includes(ua)) return true;
  const uw = new Set(ua.split(' ')), cw = new Set(ca.split(' '));
  let o = 0; uw.forEach(w => { if (cw.has(w)) o++; });
  return o / Math.max(uw.size, cw.size) >= 0.7;
}
