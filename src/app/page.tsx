'use client';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { getDecks, getStats } from '@/lib/storage';
import { Layers, Plus, BookOpen, Flame, Trophy, ArrowRight, Sparkles } from 'lucide-react';

export default function Home() {
  const decks = typeof window !== 'undefined' ? getDecks() : [];
  const stats = typeof window !== 'undefined' ? getStats() : { dailyStreak: 0, lastStudyDate: null, totalStudySessions: 0, deckStats: {} };

  const totalCards = decks.reduce((s, d) => s + d.cards.length, 0);
  const avgMastery = totalCards > 0 ? Math.round(decks.flatMap(d => d.cards).reduce((s, c) => s + c.masteryScore, 0) / totalCards) : 0;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--gray-50)' }}>
      <Navbar />
      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 16px' }}>
        {/* Hero */}
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <h1 style={{ fontSize: '36px', fontWeight: 800, marginBottom: '8px' }}>
            Welcome to <span style={{ color: 'var(--primary)' }}>FlashMind</span>
          </h1>
          <p style={{ color: 'var(--gray-400)', fontSize: '16px', marginBottom: '24px' }}>Study smarter with AI-powered flashcards</p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/decks/new" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: 'var(--primary)', color: 'white', borderRadius: '12px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
              <Plus size={16} /> Create Deck
            </Link>
            <Link href="/ai" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '12px 24px', background: 'var(--secondary)', color: 'white', borderRadius: '12px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}>
              <Sparkles size={16} /> AI Generate
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '32px' }}>
          {[
            { icon: Layers, label: 'Decks', value: decks.length, color: 'var(--primary)' },
            { icon: BookOpen, label: 'Cards', value: totalCards, color: 'var(--secondary)' },
            { icon: Flame, label: 'Streak', value: stats.dailyStreak + 'd', color: 'var(--warning)' },
            { icon: Trophy, label: 'Mastery', value: avgMastery + '%', color: 'var(--success)' },
          ].map((s, i) => (
            <div key={i} style={{ padding: '20px', borderRadius: '12px', background: 'var(--background)', border: '1px solid var(--gray-200)', textAlign: 'center' }}>
              <s.icon size={20} style={{ color: s.color, marginBottom: '8px' }} />
              <div style={{ fontSize: '24px', fontWeight: 800 }}>{s.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Recent Decks */}
        {decks.length > 0 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Your Decks</h2>
              <Link href="/decks" style={{ fontSize: '13px', color: 'var(--primary)', textDecoration: 'none', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>View all <ArrowRight size={14} /></Link>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '12px' }}>
              {decks.slice(0, 6).map(deck => {
                const mastery = deck.cards.length > 0 ? Math.round(deck.cards.reduce((s, c) => s + c.masteryScore, 0) / deck.cards.length) : 0;
                return (
                  <Link key={deck.id} href={'/decks/' + deck.id} style={{ padding: '20px', borderRadius: '12px', background: 'var(--background)', border: '1px solid var(--gray-200)', textDecoration: 'none', color: 'var(--foreground)', display: 'block' }}>
                    <div style={{ fontWeight: 700, marginBottom: '4px', fontSize: '15px' }}>{deck.name}</div>
                    <div style={{ fontSize: '13px', color: 'var(--gray-400)', marginBottom: '12px' }}>{deck.cards.length} cards</div>
                    <div style={{ height: '4px', background: 'var(--gray-100)', borderRadius: '2px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: mastery + '%', background: mastery >= 80 ? 'var(--success)' : mastery >= 40 ? 'var(--warning)' : 'var(--primary)', borderRadius: '2px' }} />
                    </div>
                    <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginTop: '4px' }}>{mastery}% mastered</div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {decks.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <BookOpen size={48} style={{ color: 'var(--gray-300)', marginBottom: '16px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>No decks yet</h3>
            <p style={{ color: 'var(--gray-400)', marginBottom: '16px' }}>Create your first deck to get started!</p>
            <Link href="/decks/new" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Create a Deck &rarr;</Link>
          </div>
        )}
      </main>
    </div>
  );
}
