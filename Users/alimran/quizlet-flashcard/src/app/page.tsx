'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { getDecks, getStats } from '@/lib/storage';
import { Deck, UserStats } from '@/lib/types';
import { Plus, BookOpen, Brain, Flame, Trophy, Clock, ChevronRight } from 'lucide-react';

export default function HomePage() {
  const [decks, setDecks] = useState<Deck[]>(() => {
    if (typeof window === 'undefined') return [];
    return getDecks();
  });
  const [stats, setStats] = useState<UserStats | null>(() => {
    if (typeof window === 'undefined') return null;
    return getStats();
  });

  useEffect(() => {
    // Re-sync when navigating back to this page
    const handleFocus = () => {
      setDecks(getDecks());
      setStats(getStats());
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const totalCards = decks.reduce((sum, d) => sum + d.cards.length, 0);
  const masteredCards = decks.reduce(
    (sum, d) => sum + d.cards.filter(c => c.masteryScore >= 80).length,
    0
  );

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '32px 16px' }}>
        {/* Hero Section */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary), #8b5cf6)',
          borderRadius: '20px',
          padding: '48px 40px',
          color: 'white',
          marginBottom: '32px',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h1 style={{ fontSize: '36px', fontWeight: 800, marginBottom: '8px' }}>
              Welcome to FlashMind
            </h1>
            <p style={{ fontSize: '18px', opacity: 0.9, marginBottom: '24px' }}>
              Study smarter with AI-powered flashcards and spaced repetition
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link href="/decks/new" style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '12px 24px', background: 'white', color: 'var(--primary)',
                borderRadius: '12px', fontWeight: 600, textDecoration: 'none',
                fontSize: '14px', transition: 'transform 0.2s',
              }}>
                <Plus size={18} /> Create Deck
              </Link>
              <Link href="/ai" style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '12px 24px', background: 'rgba(255,255,255,0.2)',
                color: 'white', borderRadius: '12px', fontWeight: 600,
                textDecoration: 'none', fontSize: '14px', border: '1px solid rgba(255,255,255,0.3)',
              }}>
                <Brain size={18} /> AI Generate
              </Link>
            </div>
          </div>
          {/* Background decoration */}
          <div style={{
            position: 'absolute', right: '-40px', top: '-40px',
            width: '200px', height: '200px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.1)',
          }} />
          <div style={{
            position: 'absolute', right: '80px', bottom: '-30px',
            width: '120px', height: '120px', borderRadius: '50%',
            background: 'rgba(255,255,255,0.07)',
          }} />
        </div>

        {/* Stats Grid */}
        <div style={{
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '16px', marginBottom: '32px',
        }}>
          <StatCard
            icon={<BookOpen size={22} />}
            label="Total Decks"
            value={decks.length}
            color="var(--primary)"
            bgColor="var(--primary-light)"
          />
          <StatCard
            icon={<Trophy size={22} />}
            label="Mastered Cards"
            value={masteredCards}
            subtitle={`of ${totalCards} total`}
            color="var(--success)"
            bgColor="var(--success-light)"
          />
          <StatCard
            icon={<Flame size={22} />}
            label="Daily Streak"
            value={stats?.dailyStreak || 0}
            subtitle={stats?.dailyStreak === 1 ? 'day' : 'days'}
            color="var(--warning)"
            bgColor="var(--warning-light)"
            streak
          />
          <StatCard
            icon={<Clock size={22} />}
            label="Study Sessions"
            value={stats?.totalStudySessions || 0}
            color="#8b5cf6"
            bgColor="#ede9fe"
          />
        </div>

        {/* Recent Decks */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Your Decks</h2>
            {decks.length > 0 && (
              <Link href="/decks" style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '14px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                View all <ChevronRight size={16} />
              </Link>
            )}
          </div>

          {decks.length === 0 ? (
            <div style={{
              textAlign: 'center', padding: '60px 20px',
              border: '2px dashed var(--gray-200)', borderRadius: '16px',
            }}>
              <BookOpen size={48} style={{ color: 'var(--gray-300)', margin: '0 auto 16px' }} />
              <p style={{ color: 'var(--gray-400)', fontSize: '16px', marginBottom: '16px' }}>
                No decks yet. Create your first deck to start studying!
              </p>
              <Link href="/decks/new" style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '10px 20px', background: 'var(--primary)', color: 'white',
                borderRadius: '10px', fontWeight: 600, textDecoration: 'none', fontSize: '14px',
              }}>
                <Plus size={16} /> Create First Deck
              </Link>
            </div>
          ) : (
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '16px',
            }}>
              {decks.slice(0, 6).map(deck => (
                <DeckCard key={deck.id} deck={deck} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({ icon, label, value, subtitle, color, bgColor, streak }: {
  icon: React.ReactNode; label: string; value: number; subtitle?: string;
  color: string; bgColor: string; streak?: boolean;
}) {
  return (
    <div style={{
      padding: '20px', borderRadius: '14px', background: 'var(--background)',
      border: '1px solid var(--gray-200)',
    }}>
      <div style={{
        width: '44px', height: '44px', borderRadius: '12px',
        background: bgColor, display: 'flex', alignItems: 'center',
        justifyContent: 'center', color, marginBottom: '12px',
      }}>
        {streak && value > 0 ? <span className="fire-icon">{icon}</span> : icon}
      </div>
      <div style={{ fontSize: '28px', fontWeight: 800, color }}>
        {value}
        {subtitle && <span style={{ fontSize: '14px', fontWeight: 400, color: 'var(--gray-400)', marginLeft: '4px' }}>{subtitle}</span>}
      </div>
      <div style={{ fontSize: '14px', color: 'var(--gray-500)', marginTop: '2px' }}>{label}</div>
    </div>
  );
}

function DeckCard({ deck }: { deck: Deck }) {
  const totalCards = deck.cards.length;
  const masteredCards = deck.cards.filter(c => c.masteryScore >= 80).length;
  const masteryPct = totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0;

  return (
    <Link href={`/decks/${deck.id}`} style={{ textDecoration: 'none' }}>
      <div style={{
        padding: '20px', borderRadius: '14px', background: 'var(--background)',
        border: '1px solid var(--gray-200)', transition: 'all 0.2s',
        cursor: 'pointer',
      }}
        onMouseEnter={e => {
          e.currentTarget.style.borderColor = 'var(--primary)';
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(99,102,241,0.1)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.borderColor = 'var(--gray-200)';
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--foreground)', marginBottom: '4px' }}>
          {deck.name}
        </h3>
        <p style={{ fontSize: '13px', color: 'var(--gray-400)', marginBottom: '16px' }}>
          {totalCards} card{totalCards !== 1 ? 's' : ''}
          {deck.description ? ` · ${deck.description.slice(0, 50)}${deck.description.length > 50 ? '...' : ''}` : ''}
        </p>

        {/* Mastery bar */}
        <div style={{ marginBottom: '8px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>Mastery</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: masteryPct >= 80 ? 'var(--success)' : masteryPct >= 40 ? 'var(--warning)' : 'var(--gray-400)' }}>
              {masteryPct}%
            </span>
          </div>
          <div style={{ height: '6px', background: 'var(--gray-100)', borderRadius: '3px', overflow: 'hidden' }}>
            <div className="progress-bar" style={{
              height: '100%', borderRadius: '3px',
              background: masteryPct >= 80 ? 'var(--success)' : masteryPct >= 40 ? 'var(--warning)' : 'var(--gray-300)',
              width: `${masteryPct}%`,
            }} />
          </div>
        </div>
      </div>
    </Link>
  );
}