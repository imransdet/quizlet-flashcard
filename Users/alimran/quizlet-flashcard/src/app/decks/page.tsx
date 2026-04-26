'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { getDecks, deleteDeck } from '@/lib/storage';
import { Deck } from '@/lib/types';
import { Plus, Trash2, Edit3, BookOpen, Play, FileQuestion, Search } from 'lucide-react';

export default function DecksPage() {
  const router = useRouter();
  const [decks, setDecks] = useState<Deck[]>(() => {
    if (typeof window === 'undefined') return [];
    return getDecks();
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const filteredDecks = decks.filter(d =>
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDelete = (id: string) => {
    deleteDeck(id);
    setDecks(getDecks());
    setShowDeleteConfirm(null);
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '1000px', margin: '0 auto', padding: '32px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: 800 }}>My Decks</h1>
          <Link href="/decks/new" style={{
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '10px 20px', background: 'var(--primary)', color: 'white',
            borderRadius: '10px', fontWeight: 600, textDecoration: 'none', fontSize: '14px',
          }}>
            <Plus size={16} /> New Deck
          </Link>
        </div>

        {/* Search */}
        {decks.length > 0 && (
          <div style={{ position: 'relative', marginBottom: '24px' }}>
            <Search size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
            <input
              type="text"
              placeholder="Search decks..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              style={{
                width: '100%', padding: '12px 14px 12px 42px',
                borderRadius: '10px', border: '1px solid var(--gray-200)',
                background: 'var(--background)', color: 'var(--foreground)',
                fontSize: '14px', outline: 'none',
              }}
            />
          </div>
        )}

        {decks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 20px' }}>
            <BookOpen size={64} style={{ color: 'var(--gray-300)', margin: '0 auto 16px' }} />
            <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>No decks yet</h2>
            <p style={{ color: 'var(--gray-400)', marginBottom: '24px' }}>
              Create your first deck to start studying
            </p>
            <Link href="/decks/new" style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '12px 24px', background: 'var(--primary)', color: 'white',
              borderRadius: '12px', fontWeight: 600, textDecoration: 'none',
            }}>
              <Plus size={18} /> Create Your First Deck
            </Link>
          </div>
        ) : filteredDecks.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>
            No decks match "{searchQuery}"
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filteredDecks.map(deck => (
              <DeckRow
                key={deck.id}
                deck={deck}
                showDeleteConfirm={showDeleteConfirm}
                onDelete={() => setShowDeleteConfirm(deck.id)}
                onConfirmDelete={() => handleDelete(deck.id)}
                onCancelDelete={() => setShowDeleteConfirm(null)}
                onStudy={() => router.push(`/decks/${deck.id}/study`)}
                onTest={() => router.push(`/decks/${deck.id}/test`)}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function DeckRow({ deck, showDeleteConfirm, onDelete, onConfirmDelete, onCancelDelete, onStudy, onTest }: {
  deck: Deck;
  showDeleteConfirm: string | null;
  onDelete: () => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  onStudy: () => void;
  onTest: () => void;
}) {
  const totalCards = deck.cards.length;
  const masteredCards = deck.cards.filter(c => c.masteryScore >= 80).length;
  const masteryPct = totalCards > 0 ? Math.round((masteredCards / totalCards) * 100) : 0;
  const isDeleting = showDeleteConfirm === deck.id;

  return (
    <div style={{
      border: '1px solid var(--gray-200)', borderRadius: '14px',
      padding: '20px', background: 'var(--background)',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Link href={`/decks/${deck.id}`} style={{ textDecoration: 'none' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--foreground)', marginBottom: '4px' }}>
              {deck.name}
            </h3>
          </Link>
          <p style={{ fontSize: '13px', color: 'var(--gray-400)', marginBottom: '8px' }}>
            {totalCards} card{totalCards !== 1 ? 's' : ''} · Created {new Date(deck.createdAt).toLocaleDateString()}
          </p>
          {/* Mastery bar */}
          <div style={{ maxWidth: '300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
              <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>Mastery</span>
              <span style={{ fontSize: '12px', fontWeight: 600, color: masteryPct >= 80 ? 'var(--success)' : 'var(--gray-400)' }}>
                {masteryPct}%
              </span>
            </div>
            <div style={{ height: '6px', background: 'var(--gray-100)', borderRadius: '3px', overflow: 'hidden' }}>
              <div className="progress-bar" style={{
                height: '100%', borderRadius: '3px',
                background: masteryPct >= 80 ? 'var(--success)' : 'var(--warning)',
                width: `${masteryPct}%`,
              }} />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          {totalCards > 0 && (
            <>
              <button onClick={onStudy} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 16px', background: 'var(--primary)', color: 'white',
                borderRadius: '8px', border: 'none', cursor: 'pointer',
                fontSize: '13px', fontWeight: 600,
              }}>
                <Play size={14} /> Study
              </button>
              <button onClick={onTest} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '8px 16px', background: 'var(--primary-light)', color: 'var(--primary)',
                borderRadius: '8px', border: '1px solid var(--primary)', cursor: 'pointer',
                fontSize: '13px', fontWeight: 600,
              }}>
                <FileQuestion size={14} /> Test
              </button>
            </>
          )}
          <Link href={`/decks/${deck.id}`} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '8px 16px', background: 'var(--gray-50)',
            borderRadius: '8px', border: '1px solid var(--gray-200)',
            fontSize: '13px', fontWeight: 600, color: 'var(--foreground)',
            textDecoration: 'none',
          }}>
            <Edit3 size={14} /> Edit
          </Link>
          {isDeleting ? (
            <div style={{ display: 'flex', gap: '4px' }}>
              <button onClick={onConfirmDelete} style={{
                padding: '8px 12px', background: 'var(--danger)', color: 'white',
                borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
              }}>
                Delete
              </button>
              <button onClick={onCancelDelete} style={{
                padding: '8px 12px', background: 'var(--gray-100)',
                borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                color: 'var(--foreground)',
              }}>
                Cancel
              </button>
            </div>
          ) : (
            <button onClick={onDelete} style={{
              padding: '8px', background: 'transparent', border: 'none',
              cursor: 'pointer', color: 'var(--gray-400)', borderRadius: '8px',
            }}>
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}