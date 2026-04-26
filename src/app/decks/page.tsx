'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { getDecks, deleteDeck } from '@/lib/storage';
import { Deck } from '@/lib/types';
import { Plus, Search, Trash2, BookOpen, Play, FileText } from 'lucide-react';

export default function DecksPage() {
  const [decks, setDecks] = useState<Deck[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => { setDecks(getDecks()); }, []);

  const filtered = decks.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));
  const handleDelete = (id: string) => { if (confirm('Delete this deck?')) { deleteDeck(id); setDecks(getDecks()); } };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800 }}>Your Decks</h1>
          <Link href="/decks/new" style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 20px', background: 'var(--primary)', color: 'white', borderRadius: '10px', textDecoration: 'none', fontWeight: 600, fontSize: '14px' }}>
            <Plus size={16} /> New Deck
          </Link>
        </div>

        <div style={{ position: 'relative', marginBottom: '24px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search decks..." style={{ width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none', background: 'var(--background)', color: 'var(--foreground)' }} />
        </div>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <BookOpen size={48} style={{ color: 'var(--gray-300)', marginBottom: '16px' }} />
            <h3 style={{ fontWeight: 600, marginBottom: '8px' }}>{search ? 'No matching decks' : 'No decks yet'}</h3>
            <p style={{ color: 'var(--gray-400)', marginBottom: '16px' }}>{search ? 'Try a different search' : 'Create your first deck!'}</p>
            {!search && <Link href="/decks/new" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>Create Deck</Link>}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {filtered.map(deck => {
              const m = deck.cards.length > 0 ? Math.round(deck.cards.reduce((s, c) => s + c.masteryScore, 0) / deck.cards.length) : 0;
              return (
                <div key={deck.id} style={{ padding: '16px 20px', borderRadius: '12px', border: '1px solid var(--gray-200)', background: 'var(--background)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Link href={'/decks/' + deck.id} style={{ flex: 1, textDecoration: 'none', color: 'var(--foreground)' }}>
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>{deck.name}</div>
                    <div style={{ fontSize: '13px', color: 'var(--gray-400)' }}>{deck.cards.length} cards &middot; {m}% mastered</div>
                  </Link>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {deck.cards.length > 0 && (
                      <>
                        <Link href={'/decks/' + deck.id + '/study'} style={{ padding: '6px 12px', borderRadius: '8px', background: 'var(--success-light)', color: 'var(--success)', textDecoration: 'none', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}><Play size={12} /> Study</Link>
                        <Link href={'/decks/' + deck.id + '/test'} style={{ padding: '6px 12px', borderRadius: '8px', background: 'var(--primary-light)', color: 'var(--primary)', textDecoration: 'none', fontSize: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}><FileText size={12} /> Test</Link>
                      </>
                    )}
                    <button onClick={() => handleDelete(deck.id)} style={{ padding: '6px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}><Trash2 size={16} /></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
