'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { getDeck, updateCardMastery, recordStudySession } from '@/lib/storage';
import { Deck, TestQuestion, TestAnswer } from '@/lib/types';
import { generateMixedTest, checkWrittenAnswer } from '@/lib/testGenerator';
import { ArrowLeft, CheckCircle, XCircle, Trophy, RotateCcw, ChevronRight, AlertCircle } from 'lucide-react';

type TestPhase = 'setup' | 'testing' | 'results';

export default function TestPage() {
  const router = useRouter();
  const params = useParams();
  const deckId = params.id as string;

  const [deck] = useState<Deck | null>(() => {
    if (typeof window === 'undefined') return null;
    return getDeck(deckId);
  });

  const [phase, setPhase] = useState<TestPhase>('setup');
  const [questionCount, setQuestionCount] = useState(10);
  const [questions, setQuestions] = useState<TestQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [results, setResults] = useState<TestAnswer[]>([]);
  const [showWrittenResult, setShowWrittenResult] = useState<null | 'correct' | 'incorrect'>(null);

  const startTest = () => {
    if (!deck) return;
    const q = generateMixedTest(deck.cards, questionCount);
    setQuestions(q);
    setAnswers({});
    setResults([]);
    setCurrentQuestion(0);
    setPhase('testing');
  };

  const handleAnswer = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const submitWrittenAnswer = () => {
    const q = questions[currentQuestion];
    const userAnswer = answers[q.id] || '';
    const isCorrect = checkWrittenAnswer(userAnswer, q.correctAnswer);
    setShowWrittenResult(isCorrect ? 'correct' : 'incorrect');
  };

  const nextQuestion = () => {
    setShowWrittenResult(null);
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      finishTest();
    }
  };

  const finishTest = () => {
    if (!deck) return;
    const testResults: TestAnswer[] = questions.map(q => {
      const userAnswer = answers[q.id] || '';
      let isCorrect = false;

      if (q.type === 'multiple-choice') {
        isCorrect = userAnswer === q.correctAnswer;
      } else if (q.type === 'written') {
        isCorrect = checkWrittenAnswer(userAnswer, q.correctAnswer);
      } else if (q.type === 'true-false') {
        isCorrect = userAnswer === q.correctAnswer;
      }

      // Update card mastery
      updateCardMastery(deckId, q.cardId, isCorrect);

      return {
        cardId: q.cardId,
        questionType: q.type,
        userAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
      };
    });

    setResults(testResults);
    setPhase('results');
    recordStudySession(deckId);
  };

  if (!deck) {
    return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Deck not found</h2>
          <Link href="/decks" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Back to Decks</Link>
        </div>
      </div>
    );
  }

  if (deck.cards.length < 2) {
    return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <AlertCircle size={48} style={{ color: 'var(--gray-300)', margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Not enough cards</h2>
          <p style={{ color: 'var(--gray-400)', marginBottom: '16px' }}>You need at least 2 cards to take a test.</p>
          <Link href={`/decks/${deckId}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Back to Deck</Link>
        </div>
      </div>
    );
  }

  // ========================
  // Setup Phase
  // ========================
  if (phase === 'setup') {
    return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <main style={{ maxWidth: '500px', margin: '0 auto', padding: '32px 16px' }}>
          <Link href={`/decks/${deckId}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gray-500)', textDecoration: 'none', marginBottom: '24px', fontSize: '14px' }}>
            <ArrowLeft size={16} /> Back to Deck
          </Link>

          <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>Test Mode</h1>
          <p style={{ color: 'var(--gray-400)', marginBottom: '32px' }}>
            {deck.name} &middot; {deck.cards.length} cards available
          </p>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '8px' }}>
              Number of Questions
            </label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {[5, 10, 15, 20].map(n => (
                n <= deck.cards.length && (
                  <button
                    key={n}
                    onClick={() => setQuestionCount(n)}
                    style={{
                      padding: '10px 20px', borderRadius: '10px',
                      border: questionCount === n ? '2px solid var(--primary)' : '1px solid var(--gray-200)',
                      background: questionCount === n ? 'var(--primary-light)' : 'var(--background)',
                      color: questionCount === n ? 'var(--primary)' : 'var(--foreground)',
                      cursor: 'pointer', fontWeight: 600, fontSize: '14px',
                    }}
                  >
                    {n}
                  </button>
                )
              ))}
            </div>
          </div>

          <div style={{
            padding: '16px', borderRadius: '12px', background: 'var(--primary-light)',
            marginBottom: '24px', fontSize: '13px', color: 'var(--primary)',
          }}>
            <strong>Test includes:</strong> Multiple Choice, Written Answers, and True/False questions
          </div>

          <button onClick={startTest} style={{
            width: '100%', padding: '14px',
            background: 'var(--primary)', color: 'white',
            borderRadius: '12px', border: 'none', cursor: 'pointer',
            fontSize: '16px', fontWeight: 700,
          }}>
            Start Test
          </button>
        </main>
      </div>
    );
  }

  // ========================
  // Results Phase
  // ========================
  if (phase === 'results') {
    const correctCount = results.filter(r => r.isCorrect).length;
    const pct = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;

    return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <main style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 16px' }}>
          <div className="animate-scale-in" style={{ textAlign: 'center', marginBottom: '32px' }}>
            <Trophy size={64} style={{
              color: pct >= 70 ? 'var(--warning)' : pct >= 40 ? 'var(--gray-400)' : 'var(--danger)',
              margin: '0 auto 16px',
            }} />
            <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
              {pct >= 90 ? 'Excellent! 🌟' : pct >= 70 ? 'Great Job! 🎉' : pct >= 50 ? 'Good Effort! 💪' : 'Keep Practicing! 📚'}
            </h1>
            <p style={{ color: 'var(--gray-400)', fontSize: '16px' }}>
              You scored {correctCount} out of {results.length} ({pct}%)
            </p>
          </div>

          {/* Score breakdown */}
          <div style={{
            display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
            gap: '12px', marginBottom: '32px',
          }}>
            <div style={{ padding: '16px', borderRadius: '12px', background: 'var(--success-light)', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--success)' }}>{correctCount}</div>
              <div style={{ fontSize: '12px', color: 'var(--success)' }}>Correct</div>
            </div>
            <div style={{ padding: '16px', borderRadius: '12px', background: 'var(--danger-light)', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--danger)' }}>{results.length - correctCount}</div>
              <div style={{ fontSize: '12px', color: 'var(--danger)' }}>Incorrect</div>
            </div>
            <div style={{ padding: '16px', borderRadius: '12px', background: 'var(--primary-light)', textAlign: 'center' }}>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--primary)' }}>{pct}%</div>
              <div style={{ fontSize: '12px', color: 'var(--primary)' }}>Score</div>
            </div>
          </div>

          {/* Detailed results */}
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>Question Review</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '24px' }}>
            {questions.map((q, i) => {
              const result = results[i];
              if (!result) return null;
              return (
                <div key={q.id} style={{
                  padding: '16px', borderRadius: '12px',
                  border: `1px solid ${result.isCorrect ? 'var(--success)' : 'var(--danger)'}`,
                  background: result.isCorrect ? 'var(--success-light)' : 'var(--danger-light)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    {result.isCorrect ? <CheckCircle size={16} style={{ color: 'var(--success)' }} /> : <XCircle size={16} style={{ color: 'var(--danger)' }} />}
                    <span style={{ fontSize: '13px', fontWeight: 600, color: result.isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                      {q.type === 'multiple-choice' ? 'Multiple Choice' : q.type === 'written' ? 'Written' : 'True/False'}
                    </span>
                  </div>
                  <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>
                    {q.question}
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--gray-600)' }}>
                    Your answer: <strong>{result.userAnswer || '(no answer)'}</strong>
                  </div>
                  {!result.isCorrect && (
                    <div style={{ fontSize: '13px', color: 'var(--success)', marginTop: '2px' }}>
                      Correct: <strong>{result.correctAnswer}</strong>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => { setPhase('setup'); }} style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '12px 24px', background: 'var(--primary)', color: 'white',
              borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '14px',
            }}>
              <RotateCcw size={16} /> Take Another Test
            </button>
            <Link href={`/decks/${deckId}`} style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '12px 24px', background: 'var(--gray-100)',
              borderRadius: '12px', fontWeight: 600, fontSize: '14px', textDecoration: 'none', color: 'var(--foreground)',
            }}>
              Back to Deck
            </Link>
          </div>
        </main>
      </div>
    );
  }

  // ========================
  // Testing Phase
  // ========================
  const q = questions[currentQuestion];
  if (!q) return null;

  const progress = Math.round(((currentQuestion) / questions.length) * 100);
  const answeredCount = Object.keys(answers).length;

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '700px', margin: '0 auto', padding: '24px 16px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--gray-500)' }}>
            Question {currentQuestion + 1} of {questions.length}
          </span>
          <span style={{
            fontSize: '12px', fontWeight: 600, padding: '4px 10px',
            borderRadius: '20px', background: 'var(--primary-light)', color: 'var(--primary)',
          }}>
            {q.type === 'multiple-choice' ? 'Multiple Choice' : q.type === 'written' ? 'Written' : 'True/False'}
          </span>
        </div>

        {/* Progress Bar */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ height: '6px', background: 'var(--gray-100)', borderRadius: '3px', overflow: 'hidden' }}>
            <div className="progress-bar" style={{
              height: '100%', borderRadius: '3px', background: 'var(--primary)',
              width: `${progress}%`,
            }} />
          </div>
        </div>

        {/* Question */}
        <div className="animate-fade-in" key={q.id}>
          <div style={{
            padding: '32px', borderRadius: '16px',
            border: '1px solid var(--gray-200)', background: 'var(--background)',
            marginBottom: '24px', textAlign: 'center',
          }}>
            <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
              {q.type === 'true-false' ? 'Is this correct?' : q.type === 'written' ? 'What is the answer?' : 'Choose the correct answer'}
            </div>
            <div style={{ fontSize: '22px', fontWeight: 600, lineHeight: 1.4 }}>
              {q.question}
            </div>
          </div>

          {/* Answer Options */}
          {q.type === 'multiple-choice' && q.options && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {q.options.map((option, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(q.id, option)}
                  style={{
                    padding: '16px 20px', borderRadius: '12px',
                    border: `2px solid ${answers[q.id] === option ? 'var(--primary)' : 'var(--gray-200)'}`,
                    background: answers[q.id] === option ? 'var(--primary-light)' : 'var(--background)',
                    color: answers[q.id] === option ? 'var(--primary)' : 'var(--foreground)',
                    cursor: 'pointer', fontSize: '15px', textAlign: 'left',
                    fontWeight: answers[q.id] === option ? 600 : 400,
                    transition: 'all 0.15s',
                  }}
                >
                  <span style={{ fontWeight: 700, marginRight: '12px', color: 'var(--gray-400)' }}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  {option}
                </button>
              ))}
            </div>
          )}

          {q.type === 'written' && (
            <div>
              <input
                type="text"
                value={answers[q.id] || ''}
                onChange={e => handleAnswer(q.id, e.target.value)}
                onKeyDown={e => e.key === 'Enter' && answers[q.id]?.trim() && submitWrittenAnswer()}
                placeholder="Type your answer..."
                autoFocus
                disabled={showWrittenResult !== null}
                style={{
                  width: '100%', padding: '16px 20px',
                  borderRadius: '12px', border: `2px solid ${showWrittenResult === 'correct' ? 'var(--success)' : showWrittenResult === 'incorrect' ? 'var(--danger)' : 'var(--gray-200)'}`,
                  background: showWrittenResult === 'correct' ? 'var(--success-light)' : showWrittenResult === 'incorrect' ? 'var(--danger-light)' : 'var(--background)',
                  color: 'var(--foreground)', fontSize: '16px', outline: 'none',
                }}
              />
              {showWrittenResult && (
                <div className="animate-fade-in" style={{ marginTop: '12px', padding: '12px 16px', borderRadius: '10px', background: showWrittenResult === 'correct' ? 'var(--success-light)' : 'var(--danger-light)' }}>
                  {showWrittenResult === 'correct' ? (
                    <span style={{ color: 'var(--success)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle size={16} /> Correct!
                    </span>
                  ) : (
                    <div>
                      <span style={{ color: 'var(--danger)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <XCircle size={16} /> Incorrect
                      </span>
                      <div style={{ color: 'var(--success)', fontSize: '14px', marginTop: '4px' }}>
                        Correct answer: <strong>{q.correctAnswer}</strong>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {q.type === 'true-false' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <button
                onClick={() => handleAnswer(q.id, 'True')}
                style={{
                  padding: '20px', borderRadius: '12px',
                  border: `2px solid ${answers[q.id] === 'True' ? 'var(--success)' : 'var(--gray-200)'}`,
                  background: answers[q.id] === 'True' ? 'var(--success-light)' : 'var(--background)',
                  color: answers[q.id] === 'True' ? 'var(--success)' : 'var(--foreground)',
                  cursor: 'pointer', fontSize: '18px', fontWeight: 700,
                }}
              >
                ✓ True
              </button>
              <button
                onClick={() => handleAnswer(q.id, 'False')}
                style={{
                  padding: '20px', borderRadius: '12px',
                  border: `2px solid ${answers[q.id] === 'False' ? 'var(--danger)' : 'var(--gray-200)'}`,
                  background: answers[q.id] === 'False' ? 'var(--danger-light)' : 'var(--background)',
                  color: answers[q.id] === 'False' ? 'var(--danger)' : 'var(--foreground)',
                  cursor: 'pointer', fontSize: '18px', fontWeight: 700,
                }}
              >
                ✗ False
              </button>
            </div>
          )}
        </div>

        {/* Submit/Next Button */}
        <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
          {q.type === 'written' && !showWrittenResult ? (
            <button
              onClick={submitWrittenAnswer}
              disabled={!answers[q.id]?.trim()}
              style={{
                padding: '12px 28px', background: answers[q.id]?.trim() ? 'var(--primary)' : 'var(--gray-200)',
                color: answers[q.id]?.trim() ? 'white' : 'var(--gray-400)',
                borderRadius: '12px', border: 'none', cursor: answers[q.id]?.trim() ? 'pointer' : 'not-allowed',
                fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px',
              }}
            >
              Submit Answer
            </button>
          ) : (
            <button
              onClick={nextQuestion}
              disabled={q.type !== 'written' && !answers[q.id]}
              style={{
                padding: '12px 28px',
                background: (q.type !== 'written' && !answers[q.id]) ? 'var(--gray-200)' : 'var(--primary)',
                color: (q.type !== 'written' && !answers[q.id]) ? 'var(--gray-400)' : 'white',
                borderRadius: '12px', border: 'none',
                cursor: (q.type !== 'written' && !answers[q.id]) ? 'not-allowed' : 'pointer',
                fontWeight: 700, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px',
              }}
            >
              {currentQuestion + 1 >= questions.length ? 'Finish Test' : 'Next Question'}
              <ChevronRight size={16} />
            </button>
          )}
        </div>
      </main>
    </div>
  );
}