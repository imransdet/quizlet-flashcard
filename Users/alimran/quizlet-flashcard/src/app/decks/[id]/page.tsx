'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import MarkdownRenderer from '@/components/MarkdownRenderer';
import { getDeck, updateDeck, createCard, updateCard, deleteCard, createCards, parseBulkImport } from '@/lib/storage';
import { Deck, Card } from '@/lib/types';
import { ArrowLeft, Plus, Trash2, Edit3, Save, X, Upload, Play, FileQuestion, FileText, AlertCircle } from 'lucide-react';

export default function DeckDetailPage() {
  const router = useRouter();
  const params = useParams();
  const deckId = params.id as string;

  const [deck, setDeck] = useState<Deck | null>(() => {
    if (typeof window === 'undefined') return null;
    return getDeck(deckId);
  });

  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState(deck?.name || '');
  const [showAddCard, setShowAddCard] = useState(false);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [editingCard, setEditingCard] = useState<string | null>(null);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [bulkText, setBulkText] = useState('');
  const [error, setError] = useState('');
  const [editFront, setEditFront] = useState('');
  const [editBack, setEditBack] = useState('');

  if (!deck) {
    return (
      <div style={{ minHeight: '100vh' }}>
        <Navbar />
        <div style={{ textAlign: 'center', padding: '80px 20px' }}>
          <AlertCircle size={48} style={{ color: 'var(--gray-300)', margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '8px' }}>Deck not found</h2>
          <Link href="/decks" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>
            Back to Decks
          </Link>
        </div>
      </div>
    );
  }

  const refreshDeck = () => setDeck(getDeck(deckId));

  const handleSaveName = () => {
    if (nameValue.trim()) {
      updateDeck(deckId, { name: nameValue.trim() });
      refreshDeck();
    }
    setEditingName(false);
  };

  const handleAddCard = () => {
    if (!front.trim() || !back.trim()) {
      setError('Both front and back are required');
      return;
    }
    createCard(deckId, front.trim(), back.trim());
    setFront('');
    setBack('');
    setError('');
    refreshDeck();
  };

  const handleBulkImport = () => {
    const cards = parseBulkImport(bulkText);
    if (cards.length === 0) {
      setError('No valid cards found. Use format: Term; Definition (one per line)');
      return;
    }
    createCards(deckId, cards);
    setBulkText('');
    setShowBulkImport(false);
    setError('');
    refreshDeck();
  };

  const handleStartEdit = (card: Card) => {
    setEditingCard(card.id);
    setEditFront(card.front);
    setEditBack(card.back);
  };

  const handleSaveEdit = (cardId: string) => {
    if (!editFront.trim() || !editBack.trim()) return;
    updateCard(deckId, cardId, { front: editFront.trim(), back: editBack.trim() });
    setEditingCard(null);
    refreshDeck();
  };

  const handleDeleteCard = (cardId: string) => {
    deleteCard(deckId, cardId);
    refreshDeck();
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '900px', margin: '0 auto', padding: '32px 16px' }}>
        <Link href="/decks" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gray-500)', textDecoration: 'none', marginBottom: '16px', fontSize: '14px' }}>
          <ArrowLeft size={16} /> Back to Decks
        </Link>

        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ flex: 1 }}>
            {editingName ? (
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  value={nameValue}
                  onChange={e => setNameValue(e.target.value)}
                  style={{ fontSize: '28px', fontWeight: 800, padding: '4px 8px', border: '2px solid var(--primary)', borderRadius: '8px', background: 'var(--background)', color: 'var(--foreground)', width: '100%' }}
                  autoFocus
                  onKeyDown={e => e.key === 'Enter' && handleSaveName()}
                />
                <button onClick={handleSaveName} style={{ padding: '8px', background: 'var(--primary)', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}>
                  <Save size={16} />
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h1 style={{ fontSize: '28px', fontWeight: 800 }}>{deck.name}</h1>
                <button onClick={() => { setEditingName(true); setNameValue(deck.name); }} style={{ padding: '4px', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }}>
                  <Edit3 size={16} />
                </button>
              </div>
            )}
            {deck.description && <p style={{ color: 'var(--gray-400)', fontSize: '14px', marginTop: '4px' }}>{deck.description}</p>}
            <p style={{ color: 'var(--gray-400)', fontSize: '13px', marginTop: '4px' }}>
              {deck.cards.length} card{deck.cards.length !== 1 ? 's' : ''}
            </p>
          </div>

          {deck.cards.length > 0 && (
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={() => router.push(`/decks/${deckId}/study`)} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 20px', background: 'var(--primary)', color: 'white',
                borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '14px',
              }}>
                <Play size={16} /> Study
              </button>
              <button onClick={() => router.push(`/decks/${deckId}/test`)} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 20px', background: 'var(--primary-light)', color: 'var(--primary)',
                borderRadius: '10px', border: '1px solid var(--primary)', cursor: 'pointer', fontWeight: 600, fontSize: '14px',
              }}>
                <FileQuestion size={16} /> Test
              </button>
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '24px', flexWrap: 'wrap' }}>
          <button onClick={() => { setShowAddCard(!showAddCard); setShowBulkImport(false); setError(''); }} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 16px', background: showAddCard ? 'var(--gray-100)' : 'var(--primary-light)',
            color: showAddCard ? 'var(--foreground)' : 'var(--primary)',
            borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '13px',
          }}>
            <Plus size={16} /> Add Card
          </button>
          <button onClick={() => { setShowBulkImport(!showBulkImport); setShowAddCard(false); setError(''); }} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '10px 16px', background: showBulkImport ? 'var(--gray-100)' : 'var(--gray-50)',
            color: showBulkImport ? 'var(--foreground)' : 'var(--gray-600)',
            borderRadius: '10px', border: '1px solid var(--gray-200)', cursor: 'pointer', fontWeight: 600, fontSize: '13px',
          }}>
            <Upload size={16} /> Bulk Import
          </button>
        </div>

        {/* Add Card Form */}
        {showAddCard && (
          <div className="animate-fade-in" style={{
            border: '2px solid var(--primary)', borderRadius: '14px',
            padding: '20px', marginBottom: '24px', background: 'var(--primary-light)',
          }}>
            <h3 style={{ fontWeight: 600, marginBottom: '16px' }}>Add New Card</h3>
            {error && <p style={{ color: 'var(--danger)', fontSize: '13px', marginBottom: '8px' }}>{error}</p>}
            <div style={{ marginBottom: '12px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: 'var(--gray-600)' }}>
                Front (Term/Question) *
              </label>
              <textarea
                value={front}
                onChange={e => { setFront(e.target.value); setError(''); }}
                placeholder="Enter term or question... (Markdown supported)"
                rows={2}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid var(--gray-200)', background: 'var(--background)',
                  color: 'var(--foreground)', fontSize: '14px', outline: 'none',
                  resize: 'vertical', fontFamily: 'inherit',
                }}
              />
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: 'var(--gray-600)' }}>
                Back (Definition/Answer) *
              </label>
              <textarea
                value={back}
                onChange={e => { setBack(e.target.value); setError(''); }}
                placeholder="Enter definition or answer... (Markdown supported)"
                rows={2}
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid var(--gray-200)', background: 'var(--background)',
                  color: 'var(--foreground)', fontSize: '14px', outline: 'none',
                  resize: 'vertical', fontFamily: 'inherit',
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button onClick={handleAddCard} style={{
                padding: '10px 20px', background: 'var(--primary)', color: 'white',
                borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '14px',
              }}>
                Add Card
              </button>
              <button onClick={() => { setShowAddCard(false); setFront(''); setBack(''); }} style={{
                padding: '10px 20px', background: 'var(--gray-100)',
                borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '14px',
                color: 'var(--foreground)',
              }}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Bulk Import Form */}
        {showBulkImport && (
          <div className="animate-fade-in" style={{
            border: '2px solid var(--gray-200)', borderRadius: '14px',
            padding: '20px', marginBottom: '24px', background: 'var(--gray-50)',
          }}>
            <h3 style={{ fontWeight: 600, marginBottom: '8px' }}>Bulk Import Cards</h3>
            <p style={{ fontSize: '13px', color: 'var(--gray-500)', marginBottom: '12px' }}>
              Paste your cards below. Use format: <code style={{ background: 'var(--gray-100)', padding: '2px 6px', borderRadius: '4px' }}>Term; Definition</code> or <code style={{ background: 'var(--gray-100)', padding: '2px 6px', borderRadius: '4px' }}>Term, Definition</code> — one card per line.
            </p>
            {error && <p style={{ color: 'var(--danger)', fontSize: '13px', marginBottom: '8px' }}>{error}</p>}
            <textarea
              value={bulkText}
              onChange={e => { setBulkText(e.target.value); setError(''); }}
              placeholder={"JavaScript; A programming language for the web\nHTML; HyperText Markup Language\nCSS; Cascading Style Sheets"}
              rows={8}
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '8px',
                border: '1px solid var(--gray-200)', background: 'var(--background)',
                color: 'var(--foreground)', fontSize: '14px', outline: 'none',
                resize: 'vertical', fontFamily: 'monospace',
              }}
            />
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
              <button onClick={handleBulkImport} style={{
                display: 'flex', alignItems: 'center', gap: '6px',
                padding: '10px 20px', background: 'var(--primary)', color: 'white',
                borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '14px',
              }}>
                <Upload size={14} /> Import Cards
              </button>
              <button onClick={() => { setShowBulkImport(false); setBulkText(''); }} style={{
                padding: '10px 20px', background: 'var(--gray-100)',
                borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '14px',
                color: 'var(--foreground)',
              }}>
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Card List */}
        {deck.cards.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', border: '2px dashed var(--gray-200)', borderRadius: '16px' }}>
            <FileText size={48} style={{ color: 'var(--gray-300)', margin: '0 auto 16px' }} />
            <p style={{ color: 'var(--gray-400)', fontSize: '16px', marginBottom: '16px' }}>
              This deck is empty. Add some cards to get started!
            </p>
            <button onClick={() => setShowAddCard(true)} style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '10px 20px', background: 'var(--primary)', color: 'white',
              borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 600,
            }}>
              <Plus size={16} /> Add First Card
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {deck.cards.map((card, index) => (
              <div key={card.id} style={{
                border: '1px solid var(--gray-200)', borderRadius: '12px',
                padding: '16px 20px', background: 'var(--background)',
              }}>
                {editingCard === card.id ? (
                  <div className="animate-fade-in">
                    <div style={{ marginBottom: '8px' }}>
                      <input
                        value={editFront}
                        onChange={e => setEditFront(e.target.value)}
                        placeholder="Front (Term)"
                        style={{
                          width: '100%', padding: '8px 12px', borderRadius: '8px',
                          border: '1px solid var(--gray-200)', background: 'var(--background)',
                          color: 'var(--foreground)', fontSize: '14px', outline: 'none',
                        }}
                      />
                    </div>
                    <div style={{ marginBottom: '8px' }}>
                      <input
                        value={editBack}
                        onChange={e => setEditBack(e.target.value)}
                        placeholder="Back (Definition)"
                        style={{
                          width: '100%', padding: '8px 12px', borderRadius: '8px',
                          border: '1px solid var(--gray-200)', background: 'var(--background)',
                          color: 'var(--foreground)', fontSize: '14px', outline: 'none',
                        }}
                      />
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button onClick={() => handleSaveEdit(card.id)} style={{
                        padding: '6px 12px', background: 'var(--success)', color: 'white',
                        borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 600,
                        display: 'flex', alignItems: 'center', gap: '4px',
                      }}>
                        <Save size={12} /> Save
                      </button>
                      <button onClick={() => setEditingCard(null)} style={{
                        padding: '6px 12px', background: 'var(--gray-100)',
                        borderRadius: '6px', border: 'none', cursor: 'pointer', fontSize: '12px',
                        display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--foreground)',
                      }}>
                        <X size={12} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <span style={{
                      fontSize: '12px', fontWeight: 700, color: 'var(--gray-300)',
                      minWidth: '24px', paddingTop: '2px',
                    }}>
                      {index + 1}
                    </span>
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', minWidth: 0 }}>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>Term</div>
                        <div style={{ fontSize: '14px', overflowWrap: 'break-word' }}>
                          <MarkdownRenderer content={card.front} />
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '11px', color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' }}>Definition</div>
                        <div style={{ fontSize: '14px', overflowWrap: 'break-word' }}>
                          <MarkdownRenderer content={card.back} />
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                      {/* Mastery indicator */}
                      <span style={{
                        padding: '2px 8px', borderRadius: '12px', fontSize: '11px', fontWeight: 600,
                        background: card.masteryScore >= 80 ? 'var(--success-light)' : card.masteryScore >= 40 ? 'var(--warning-light)' : 'var(--danger-light)',
                        color: card.masteryScore >= 80 ? 'var(--success)' : card.masteryScore >= 40 ? 'var(--warning)' : 'var(--danger)',
                      }}>
                        {card.masteryScore}%
                      </span>
                      <button onClick={() => handleStartEdit(card)} style={{
                        padding: '4px', background: 'transparent', border: 'none',
                        cursor: 'pointer', color: 'var(--gray-400)',
                      }}>
                        <Edit3 size={14} />
                      </button>
                      <button onClick={() => handleDeleteCard(card.id)} style={{
                        padding: '4px', background: 'transparent', border: 'none',
                        cursor: 'pointer', color: 'var(--gray-400)',
                      }}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}