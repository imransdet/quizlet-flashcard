'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { getDeck, recordStudySession } from '@/lib/storage';
import { Deck, TestQuestion, TestAnswer } from '@/lib/types';
import { generateMixedTest, checkWrittenAnswer } from '@/lib/testGenerator';
import { ArrowLeft, CheckCircle, XCircle, Trophy, RotateCcw } from 'lucide-react';

export default function TestPage() {
  const params = useParams();
  const deckId = params.id as string;
  const deck = typeof window !== 'undefined' ? getDeck(deckId) : null;

  const [questions] = useState<TestQuestion[]>(() => deck && deck.cards.length >= 2 ? generateMixedTest(deck.cards, Math.min(20, deck.cards.length)) : []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [writtenAnswer, setWrittenAnswer] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [answers, setAnswers] = useState<TestAnswer[]>([]);
  const [isComplete, setIsComplete] = useState(false);

  if (!deck) return (<div style={{ minHeight: '100vh' }}><Navbar /><div style={{ textAlign: 'center', padding: '80px 20px' }}><h2>Deck not found</h2><Link href="/decks" style={{ color: 'var(--primary)' }}>Back to Decks</Link></div></div>);
  if (deck.cards.length < 2) return (<div style={{ minHeight: '100vh' }}><Navbar /><div style={{ textAlign: 'center', padding: '80px 20px' }}><h2>Need at least 2 cards</h2><Link href={'/decks/' + deckId} style={{ color: 'var(--primary)' }}>Add more cards</Link></div></div>);
  if (questions.length === 0) return (<div style={{ minHeight: '100vh' }}><Navbar /><div style={{ textAlign: 'center', padding: '80px' }}><h2>Could not generate test</h2></div></div>);

  const q = questions[currentIndex];
  if (!q) return null;

  const handleSubmit = () => {
    let correct = false;
    if (q.type === 'written') correct = checkWrittenAnswer(writtenAnswer, q.correctAnswer);
    else correct = selectedAnswer === q.correctAnswer;
    setAnswers(prev => [...prev, { cardId: q.cardId, questionType: q.type, userAnswer: q.type === 'written' ? writtenAnswer : (selectedAnswer || ''), correctAnswer: q.correctAnswer, isCorrect: correct }]);
    setIsSubmitted(true);
  };

  const handleNext = () => {
    if (currentIndex + 1 < questions.length) { setCurrentIndex(prev => prev + 1); setSelectedAnswer(null); setWrittenAnswer(''); setIsSubmitted(false); }
    else { setIsComplete(true); recordStudySession(deckId); }
  };

  const correctCount = answers.filter(a => a.isCorrect).length;

  if (isComplete) {
    const pct = Math.round((correctCount / answers.length) * 100);
    const grade = pct >= 90 ? 'A' : pct >= 80 ? 'B' : pct >= 70 ? 'C' : pct >= 60 ? 'D' : 'F';
    return (
      <div style={{ minHeight: '100vh' }}><Navbar />
        <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 16px', textAlign: 'center' }} className="animate-scale-in">
          <Trophy size={64} style={{ color: pct >= 70 ? 'var(--success)' : 'var(--warning)', margin: '0 auto 24px' }} />
          <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '4px' }}>Test Complete!</h1>
          <div style={{ fontSize: '48px', fontWeight: 900, color: pct >= 70 ? 'var(--success)' : 'var(--danger)', margin: '16px 0' }}>{grade} ({pct}%)</div>
          <p style={{ color: 'var(--gray-400)', marginBottom: '24px' }}>{correctCount} of {answers.length} correct</p>
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '32px' }}>
            {answers.map((a, i) => (
              <div key={i} style={{ width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700, background: a.isCorrect ? 'var(--success-light)' : 'var(--danger-light)', color: a.isCorrect ? 'var(--success)' : 'var(--danger)' }}>{i + 1}</div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link href={'/decks/' + deckId + '/test'} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: 'var(--primary)', color: 'white', borderRadius: '12px', fontWeight: 600, textDecoration: 'none' }}><RotateCcw size={16} /> Retake</Link>
            <Link href={'/decks/' + deckId} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: 'var(--gray-100)', borderRadius: '12px', fontWeight: 600, textDecoration: 'none', color: 'var(--foreground)' }}>Back to Deck</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh' }}><Navbar />
      <main style={{ maxWidth: '600px', margin: '0 auto', padding: '32px 16px' }}>
        <Link href={'/decks/' + deckId} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gray-500)', textDecoration: 'none', marginBottom: '20px', fontSize: '14px' }}><ArrowLeft size={16} /> Back to Deck</Link>
        <div style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>Question {currentIndex + 1} of {questions.length}</span>
            <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{q.type.replace('-', ' ')}</span>
          </div>
          <div style={{ height: '6px', background: 'var(--gray-100)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: ((currentIndex) / questions.length * 100) + '%', background: 'var(--primary)', borderRadius: '3px', transition: 'width 0.3s' }} />
          </div>
        </div>
        <div style={{ padding: '24px', borderRadius: '16px', background: 'var(--background)', border: '1px solid var(--gray-200)', marginBottom: '20px' }}>
          <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>{q.type === 'multiple-choice' ? 'Choose the correct answer' : q.type === 'written' ? 'Type your answer' : 'True or False?'}</div>
          <div style={{ fontSize: '18px', fontWeight: 600 }}>{q.question}</div>
        </div>
        {q.type === 'multiple-choice' && q.options && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
            {q.options.map((opt, i) => {
              let bg = 'var(--background)', bc = 'var(--gray-200)', c = 'var(--foreground)';
              if (isSubmitted && opt === q.correctAnswer) { bg = 'var(--success-light)'; bc = 'var(--success)'; c = 'var(--success)'; }
              else if (isSubmitted && opt === selectedAnswer && opt !== q.correctAnswer) { bg = 'var(--danger-light)'; bc = 'var(--danger)'; c = 'var(--danger)'; }
              else if (!isSubmitted && opt === selectedAnswer) { bg = 'var(--primary-light)'; bc = 'var(--primary)'; c = 'var(--primary)'; }
              return (
                <button key={i} onClick={() => !isSubmitted && setSelectedAnswer(opt)} style={{ padding: '14px 16px', borderRadius: '12px', border: '2px solid ' + bc, background: bg, cursor: isSubmitted ? 'default' : 'pointer', textAlign: 'left', fontSize: '14px', fontWeight: 500, color: c, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>{opt}</span>
                  {isSubmitted && opt === q.correctAnswer && <CheckCircle size={18} style={{ color: 'var(--success)' }} />}
                  {isSubmitted && opt === selectedAnswer && opt !== q.correctAnswer && <XCircle size={18} style={{ color: 'var(--danger)' }} />}
                </button>
              );
            })}
          </div>
        )}
        {q.type === 'written' && (
          <div style={{ marginBottom: '20px' }}>
            <input type="text" value={writtenAnswer} onChange={e => setWrittenAnswer(e.target.value)} disabled={isSubmitted} placeholder="Type your answer..." style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', border: '2px solid ' + (isSubmitted ? (checkWrittenAnswer(writtenAnswer, q.correctAnswer) ? 'var(--success)' : 'var(--danger)') : 'var(--gray-200)'), fontSize: '14px', outline: 'none', background: 'var(--background)', color: 'var(--foreground)' }} />
            {isSubmitted && <div style={{ marginTop: '8px', padding: '10px', borderRadius: '8px', background: checkWrittenAnswer(writtenAnswer, q.correctAnswer) ? 'var(--success-light)' : 'var(--danger-light)', fontSize: '13px' }}>
              {checkWrittenAnswer(writtenAnswer, q.correctAnswer) ? '✓ Correct!' : <>✗ Correct answer: <strong>{q.correctAnswer}</strong></>}
            </div>}
          </div>
        )}
        {q.type === 'true-false' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
            {['True', 'False'].map(opt => {
              let bg = 'var(--background)', bc = 'var(--gray-200)', c = 'var(--foreground)';
              if (isSubmitted && opt === q.correctAnswer) { bg = 'var(--success-light)'; bc = 'var(--success)'; c = 'var(--success)'; }
              else if (isSubmitted && opt === selectedAnswer && opt !== q.correctAnswer) { bg = 'var(--danger-light)'; bc = 'var(--danger)'; c = 'var(--danger)'; }
              else if (!isSubmitted && opt === selectedAnswer) { bg = 'var(--primary-light)'; bc = 'var(--primary)'; c = 'var(--primary)'; }
              return (<button key={opt} onClick={() => !isSubmitted && setSelectedAnswer(opt)} style={{ padding: '16px', borderRadius: '12px', border: '2px solid ' + bc, background: bg, cursor: isSubmitted ? 'default' : 'pointer', fontSize: '16px', fontWeight: 700, color: c }}>{opt}</button>);
            })}
          </div>
        )}
        {!isSubmitted ? (
          <button onClick={handleSubmit} disabled={q.type === 'written' ? !writtenAnswer : !selectedAnswer} style={{ width: '100%', padding: '14px', background: (q.type === 'written' ? !writtenAnswer : !selectedAnswer) ? 'var(--gray-200)' : 'var(--primary)', color: (q.type === 'written' ? !writtenAnswer : !selectedAnswer) ? 'var(--gray-400)' : 'white', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '16px' }}>Submit Answer</button>
        ) : (
          <button onClick={handleNext} style={{ width: '100%', padding: '14px', background: 'var(--primary)', color: 'white', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '16px' }}>{currentIndex + 1 < questions.length ? 'Next Question' : 'See Results'}</button>
        )}
      </main>
    </div>
  );
}
