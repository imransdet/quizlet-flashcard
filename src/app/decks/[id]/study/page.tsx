'use client';
import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import FlipCard from '@/components/FlipCard';
import { getDeck, updateCardMastery, recordStudySession, shuffleArray } from '@/lib/storage';
import { Deck } from '@/lib/types';
import { ChevronLeft, ChevronRight, Shuffle, CheckCircle, XCircle, RotateCcw, Trophy, X } from 'lucide-react';

export default function StudyPage() {
  const params = useParams();
  const deckId = params.id as string;
  const [deck] = useState<Deck | null>(() => typeof window === 'undefined' ? null : getDeck(deckId));
  const [cardOrder, setCardOrder] = useState<string[]>(() => deck ? deck.cards.map((c: { id: string }) => c.id) : []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knowCount, setKnowCount] = useState(0);
  const [dontKnowCount, setDontKnowCount] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [pendingCards, setPendingCards] = useState<string[]>([]);
  const [knowStreaks, setKnowStreaks] = useState<Record<string, number>>({});
  const [isShuffled, setIsShuffled] = useState(false);

  const isFlippedRef = useRef(isFlipped);
  const currentIndexRef = useRef(currentIndex);
  const cardOrderRef = useRef(cardOrder);
  isFlippedRef.current = isFlipped;
  currentIndexRef.current = currentIndex;
  cardOrderRef.current = cardOrder;

  const cardMap = deck ? Object.fromEntries(deck.cards.map((c: { id: string; front: string; back: string; masteryScore: number }) => [c.id, c])) : {};
  const currentCardId = cardOrder[currentIndex] || null;
  const currentCard = currentCardId ? (cardMap as Record<string, { id: string; front: string; back: string; masteryScore: number }>)[currentCardId] : null;

  const handleFlip = useCallback(() => { setIsFlipped(p => !p); }, []);

  const handleAssessment = (know: boolean) => {
    if (!currentCardId || !deck) return;
    if (know) {
      const newStreak = (knowStreaks[currentCardId] || 0) + 1;
      setKnowStreaks(prev => ({ ...prev, [currentCardId]: newStreak }));
      setKnowCount(prev => prev + 1);
      updateCardMastery(deckId, currentCardId, true);
      if (newStreak < 2) setPendingCards(prev => [...prev, currentCardId]);
    } else {
      setDontKnowCount(prev => prev + 1);
      updateCardMastery(deckId, currentCardId, false);
      setKnowStreaks(prev => ({ ...prev, [currentCardId]: 0 }));
      setPendingCards(prev => [...prev, currentCardId]);
    }
    goToNext();
  };

  const goToNext = () => {
    setIsFlipped(false);
    if (currentIndex + 1 < cardOrder.length) { setCurrentIndex(prev => prev + 1); }
    else if (pendingCards.length > 0) { setCardOrder(prev => [...prev, ...shuffleArray([...pendingCards])]); setPendingCards([]); setCurrentIndex(cardOrder.length); }
    else { setIsComplete(true); recordStudySession(deckId); }
  };

  const handleShuffle = () => { if (!deck) return; const r = cardOrder.slice(currentIndex); setCardOrder([...cardOrder.slice(0, currentIndex), ...shuffleArray(r)]); setIsShuffled(true); };
  const handleRestart = () => { if (!deck) return; setCardOrder(deck.cards.map((c: { id: string }) => c.id)); setCurrentIndex(0); setIsFlipped(false); setKnowCount(0); setDontKnowCount(0); setIsComplete(false); setPendingCards([]); setKnowStreaks({}); setIsShuffled(false); };

  useEffect(() => {
    // Using inline function with explicit EventListenerObject to avoid Turbopack type issue
    const obj = {
      handleEvent(e: KeyboardEvent) {
        if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
        if (e.code === 'Space') { e.preventDefault(); handleFlip(); }
        if (e.code === 'ArrowLeft' && currentIndexRef.current > 0) { setCurrentIndex(p => p - 1); setIsFlipped(false); }
        if (e.code === 'ArrowRight' && currentIndexRef.current + 1 < cardOrderRef.current.length) { setCurrentIndex(p => p + 1); setIsFlipped(false); }
        if (isFlippedRef.current && e.key === '1') handleAssessment(true);
        if (isFlippedRef.current && e.key === '2') handleAssessment(false);
      }
    };
    window.addEventListener('keydown', obj);
    return () => window.removeEventListener('keydown', obj);
  }, [handleFlip]);

  if (!deck) return (<div style={{ minHeight: '100vh' }}><Navbar /><div style={{ textAlign: 'center', padding: '80px 20px' }}><h2 style={{ fontSize: '20px', fontWeight: 600 }}>Deck not found</h2><Link href="/decks" style={{ color: 'var(--primary)' }}>Back to Decks</Link></div></div>);
  if (deck.cards.length === 0) return (<div style={{ minHeight: '100vh' }}><Navbar /><div style={{ textAlign: 'center', padding: '80px 20px' }}><h2 style={{ fontSize: '20px', fontWeight: 600 }}>No cards to study</h2><Link href={'/decks/' + deckId} style={{ color: 'var(--primary)' }}>Add some cards first</Link></div></div>);

  if (isComplete) {
    const total = knowCount + dontKnowCount;
    const pct = total > 0 ? Math.round((knowCount / total) * 100) : 0;
    return (
      <div style={{ minHeight: '100vh' }}><Navbar />
        <div style={{ maxWidth: '500px', margin: '0 auto', padding: '60px 16px', textAlign: 'center' }} className="animate-scale-in">
          <Trophy size={64} style={{ color: 'var(--warning)', margin: '0 auto 24px' }} />
          <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>Session Complete!</h1>
          <p style={{ color: 'var(--gray-400)', marginBottom: '32px' }}>Great job studying &ldquo;{deck.name}&rdquo;</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '32px' }}>
            <div style={{ padding: '20px', borderRadius: '12px', background: 'var(--success-light)' }}><div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--success)' }}>{knowCount}</div><div style={{ fontSize: '13px', color: 'var(--success)' }}>Know</div></div>
            <div style={{ padding: '20px', borderRadius: '12px', background: 'var(--danger-light)' }}><div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--danger)' }}>{dontKnowCount}</div><div style={{ fontSize: '13px', color: 'var(--danger)' }}>Don't Know</div></div>
            <div style={{ padding: '20px', borderRadius: '12px', background: 'var(--primary-light)' }}><div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--primary)' }}>{pct}%</div><div style={{ fontSize: '13px', color: 'var(--primary)' }}>Accuracy</div></div>
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={handleRestart} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: 'var(--primary)', color: 'white', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 600 }}><RotateCcw size={16} /> Study Again</button>
            <Link href={'/decks/' + deckId} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: 'var(--gray-100)', borderRadius: '12px', fontWeight: 600, textDecoration: 'none', color: 'var(--foreground)' }}>Back to Deck</Link>
          </div>
        </div>
      </div>
    );
  }

  const progress = cardOrder.length > 0 ? Math.round((currentIndex / cardOrder.length) * 100) : 0;
  const card = currentCard as { id: string; front: string; back: string; masteryScore: number } | null;

  return (
    <div style={{ minHeight: '100vh' }}><Navbar />
      <main style={{ maxWidth: '700px', margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <Link href={'/decks/' + deckId} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gray-500)', textDecoration: 'none', fontSize: '14px' }}><X size={16} /> Exit</Link>
          <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--gray-500)' }}>{deck.name}</span>
          <button onClick={handleShuffle} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '6px 12px', background: isShuffled ? 'var(--primary-light)' : 'transparent', border: isShuffled ? '1px solid var(--primary)' : '1px solid var(--gray-200)', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: 600, color: isShuffled ? 'var(--primary)' : 'var(--gray-500)' }}><Shuffle size={12} /> Shuffle</button>
        </div>
        <div style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>Card {currentIndex + 1} of {cardOrder.length}</span>
            <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{progress}%</span>
          </div>
          <div style={{ height: '6px', background: 'var(--gray-100)', borderRadius: '3px', overflow: 'hidden' }}>
            <div className="progress-bar" style={{ height: '100%', borderRadius: '3px', background: 'var(--primary)', width: progress + '%' }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', justifyContent: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--success)' }}><CheckCircle size={14} /> {knowCount}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--danger)' }}><XCircle size={14} /> {dontKnowCount}</span>
          {pendingCards.length > 0 && <span style={{ fontSize: '13px', color: 'var(--warning)' }}>{pendingCards.length} pending</span>}
        </div>
        {card && (<div style={{ height: '350px', marginBottom: '24px' }}><FlipCard front={card.front} back={card.back} isFlipped={isFlipped} onFlip={handleFlip} showMastery masteryScore={card.masteryScore} /></div>)}
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px' }}>
          <button onClick={() => { if (currentIndex > 0) { setCurrentIndex(p => p - 1); setIsFlipped(false); } }} disabled={currentIndex === 0} style={{ padding: '12px', background: 'var(--gray-100)', borderRadius: '10px', border: 'none', cursor: currentIndex === 0 ? 'not-allowed' : 'pointer', color: currentIndex === 0 ? 'var(--gray-300)' : 'var(--foreground)' }}><ChevronLeft size={20} /></button>
          {!isFlipped ? (
            <button onClick={handleFlip} style={{ padding: '14px 32px', background: 'var(--primary)', color: 'white', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '16px' }}>Flip Card</button>
          ) : (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button onClick={() => handleAssessment(false)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 28px', background: 'var(--danger)', color: 'white', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 700 }}><XCircle size={18} /> Don't Know</button>
              <button onClick={() => handleAssessment(true)} style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '14px 28px', background: 'var(--success)', color: 'white', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 700 }}><CheckCircle size={18} /> Know</button>
            </div>
          )}
          <button onClick={() => { if (currentIndex + 1 < cardOrder.length) { setCurrentIndex(p => p + 1); setIsFlipped(false); } }} disabled={currentIndex + 1 >= cardOrder.length} style={{ padding: '12px', background: 'var(--gray-100)', borderRadius: '10px', border: 'none', cursor: currentIndex + 1 >= cardOrder.length ? 'not-allowed' : 'pointer', color: currentIndex + 1 >= cardOrder.length ? 'var(--gray-300)' : 'var(--foreground)' }}><ChevronRight size={20} /></button>
        </div>
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '12px', color: 'var(--gray-400)' }}>
          <kbd style={{ padding: '2px 6px', background: 'var(--gray-100)', borderRadius: '4px', border: '1px solid var(--gray-200)' }}>Space</kbd> Flip &middot;
          <kbd style={{ padding: '2px 6px', background: 'var(--success-light)', borderRadius: '4px', border: '1px solid var(--success)' }}>1</kbd> Know &middot;
          <kbd style={{ padding: '2px 6px', background: 'var(--danger-light)', borderRadius: '4px', border: '1px solid var(--danger)' }}>2</kbd> Don't Know
        </div>
      </main>
    </div>
  );
}