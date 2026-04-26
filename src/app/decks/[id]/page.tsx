'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { getDeck, createCard, updateCard, deleteCard, updateDeck, deleteDeck } from '@/lib/storage';
import { Deck } from '@/lib/types';
import { ArrowLeft, Plus, Play, FileText, Edit3, Trash2, Save, X } from 'lucide-react';

export default function DeckDetailPage() {
  const router = useRouter();
  const params = useParams();
  const deckId = params.id as string;
  const [deck, setDeck] = useState<Deck | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [editingCard, setEditingCard] = useState<string | null>(null);
  const [editFront, setEditFront] = useState('');
  const [editBack, setEditBack] = useState('');

  useEffect(() => { const d = getDeck(deckId); if (d) setDeck(d); }, [deckId]);
  const refresh = () => setDeck(getDeck(deckId));

  const handleAddCard = () => {
    if (!newFront.trim() || !newBack.trim()) return;
    createCard(deckId, newFront.trim(), newBack.trim());
    setNewFront(''); setNewBack(''); setShowAdd(false); refresh();
  };

  const handleSaveEdit = (cardId: string) => {
    if (!editFront.trim() || !editBack.trim()) return;
    updateCard(deckId, cardId, { front: editFront.trim(), back: editBack.trim() });
    setEditingCard(null); refresh();
  };

  const handleDeleteCard = (cardId: string) => {
    if (!confirm('Delete this card?')) return;
    deleteCard(deckId, cardId); refresh();
  };

  const handleDeleteDeck = () => {
    if (!confirm('Delete this entire deck?')) return;
    deleteDeck(deckId); router.push('/decks');
  };

  if (!deck) return (<div style={{ minHeight: '100vh' }}><Navbar /><div style={{ textAlign: 'center', padding: '80px 20px' }}><h2>Deck not found</h2><Link href="/decks" style={{ color: 'var(--primary)' }}>Back to Decks</Link></div></div>);

  const mastery = deck.cards.length > 0 ? Math.round(deck.cards.reduce((s, c) => s + c.masteryScore, 0) / deck.cards.length) : 0;

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 16px' }}>
        <Link href="/decks" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gray-500)', textDecoration: 'none', marginBottom: '16px', fontSize: '14px' }}><ArrowLeft size={16} /> Back to Decks</Link>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '4px' }}>{deck.name}</h1>
            {deck.description && <p style={{ color: 'var(--gray-400)', fontSize: '14px' }}>{deck.description}</p>}
          </div>
          <button onClick={handleDeleteDeck} style={{ padding: '8px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}><Trash2 size={16} /></button>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '13px', color: 'var(--gray-400)' }}>{deck.cards.length} cards</span>
            <span style={{ fontSize: '13px', color: mastery >= 80 ? 'var(--success)' : mastery >= 40 ? 'var(--warning)' : 'var(--gray-400)' }}>{mastery}% mastered</span>
          </div>
          <div style={{ height: '6px', background: 'var(--gray-100)', borderRadius: '3px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: mastery + '%', background: mastery >= 80 ? 'var(--success)' : mastery >= 40 ? 'var(--warning)' : 'var(--primary)', borderRadius: '3px', transition: 'width 0.3s' }} />
          </div>
        </div>

        {deck.cards.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
            <Link href={'/decks/' + deckId + '/study'} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', background: 'var(--success)', color: 'white', borderRadius: '10px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}><Play size={16} /> Study</Link>
            <Link href={'/decks/' + deckId + '/test'} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px', background: 'var(--primary)', color: 'white', borderRadius: '10px', textDecoration: 'none', fontWeight: 700, fontSize: '14px' }}><FileText size={16} /> Test</Link>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Cards</h2>
          <button onClick={() => setShowAdd(!showAdd)} style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '8px 16px', background: 'var(--primary)', color: 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}><Plus size={14} /> Add Card</button>
        </div>

        {showAdd && (
          <div style={{ padding: '16px', borderRadius: '12px', border: '2px solid var(--primary)', background: 'var(--primary-light)', marginBottom: '12px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
              <input type="text" value={newFront} onChange={e => setNewFront(e.target.value)} placeholder="Term/Front *" style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none' }} />
              <input type="text" value={newBack} onChange={e => setNewBack(e.target.value)} placeholder="Definition/Back *" style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none' }} />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={handleAddCard} disabled={!newFront.trim() || !newBack.trim()} style={{ padding: '8px 16px', background: (!newFront.trim() || !newBack.trim()) ? 'var(--gray-200)' : 'var(--success)', color: (!newFront.trim() || !newBack.trim()) ? 'var(--gray-400)' : 'white', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '13px' }}><Save size={14} /> Save</button>
              <button onClick={() => { setShowAdd(false); setNewFront(''); setNewBack(''); }} style={{ padding: '8px 16px', background: 'var(--gray-100)', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '13px' }}>Cancel</button>
            </div>
          </div>
        )}

        {deck.cards.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--gray-400)' }}>No cards yet. Add some to get started!</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {deck.cards.map((card, i) => (
              <div key={card.id} style={{ padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--gray-200)', background: 'var(--background)' }}>
                {editingCard === card.id ? (
                  <div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '8px' }}>
                      <input type="text" value={editFront} onChange={e => setEditFront(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none' }} />
                      <input type="text" value={editBack} onChange={e => setEditBack(e.target.value)} style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none' }} />
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button onClick={() => handleSaveEdit(card.id)} style={{ padding: '4px 12px', background: 'var(--success)', color: 'white', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 600 }}>Save</button>
                      <button onClick={() => setEditingCard(null)} style={{ padding: '4px 12px', background: 'var(--gray-100)', borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', flex: 1 }}>
                      <div><span style={{ fontSize: '11px', color: 'var(--gray-400)', textTransform: 'uppercase' }}>Term</span><div style={{ fontSize: '14px', fontWeight: 500 }}>{card.front}</div></div>
                      <div><span style={{ fontSize: '11px', color: 'var(--gray-400)', textTransform: 'uppercase' }}>Definition</span><div style={{ fontSize: '14px', fontWeight: 500 }}>{card.back}</div></div>
                    </div>
                    <div style={{ display: 'flex', gap: '4px', marginLeft: '8px' }}>
                      <button onClick={() => { setEditingCard(card.id); setEditFront(card.front); setEditBack(card.back); }} style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}><Edit3 size={14} /></button>
                      <button onClick={() => handleDeleteCard(card.id)} style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}><Trash2 size={14} /></button>
                    </div>
                  </div>
                )}
                <div style={{ marginTop: '4px', height: '2px', background: 'var(--gray-100)', borderRadius: '1px', overflow: 'hidden' }}><div style={{ height: '100%', width: card.masteryScore + '%', background: card.masteryScore >= 80 ? 'var(--success)' : card.masteryScore >= 40 ? 'var(--warning)' : 'var(--gray-300)' }} /></div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
