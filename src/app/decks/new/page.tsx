'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { createDeck, createCards, parseBulkImport } from '@/lib/storage';
import { ArrowLeft, Upload, Plus } from 'lucide-react';
import Link from 'next/link';

export default function NewDeckPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [mode, setMode] = useState<'manual' | 'bulk'>('manual');
  const [bulkText, setBulkText] = useState('');
  const [cards, setCards] = useState([{ front: '', back: '' }]);

  const addCard = () => setCards([...cards, { front: '', back: '' }]);
  const updateCardField = (i: number, field: 'front' | 'back', val: string) => { const c = [...cards]; c[i][field] = val; setCards(c); };
  const removeCard = (i: number) => { if (cards.length > 1) setCards(cards.filter((_, j) => j !== i)); };

  const handleSubmit = () => {
    if (!name.trim()) return;
    const deck = createDeck(name.trim(), desc.trim());
    if (mode === 'manual') {
      const valid = cards.filter(c => c.front.trim() && c.back.trim());
      if (valid.length > 0) createCards(deck.id, valid);
    } else {
      const imported = parseBulkImport(bulkText);
      if (imported.length > 0) createCards(deck.id, imported);
    }
    router.push('/decks/' + deck.id);
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 16px' }}>
        <Link href="/decks" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gray-500)', textDecoration: 'none', marginBottom: '24px', fontSize: '14px' }}><ArrowLeft size={16} /> Back to Decks</Link>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '24px' }}>Create New Deck</h1>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Deck Name *</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="e.g., Biology Chapter 5" style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none', background: 'var(--background)', color: 'var(--foreground)' }} />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Description</label>
          <input type="text" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Optional description" style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none', background: 'var(--background)', color: 'var(--foreground)' }} />
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          <button onClick={() => setMode('manual')} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: mode === 'manual' ? '2px solid var(--primary)' : '1px solid var(--gray-200)', background: mode === 'manual' ? 'var(--primary-light)' : 'var(--background)', cursor: 'pointer', fontWeight: 600, fontSize: '13px', color: mode === 'manual' ? 'var(--primary)' : 'var(--gray-500)' }}><Plus size={14} /> Manual Entry</button>
          <button onClick={() => setMode('bulk')} style={{ flex: 1, padding: '10px', borderRadius: '8px', border: mode === 'bulk' ? '2px solid var(--primary)' : '1px solid var(--gray-200)', background: mode === 'bulk' ? 'var(--primary-light)' : 'var(--background)', cursor: 'pointer', fontWeight: 600, fontSize: '13px', color: mode === 'bulk' ? 'var(--primary)' : 'var(--gray-500)' }}><Upload size={14} /> Bulk Import</button>
        </div>

        {mode === 'manual' ? (
          <div>
            {cards.map((c, i) => (
              <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', marginBottom: '8px' }}>
                <input type="text" value={c.front} onChange={e => updateCardField(i, 'front', e.target.value)} placeholder="Term/Front" style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none', background: 'var(--background)', color: 'var(--foreground)' }} />
                <input type="text" value={c.back} onChange={e => updateCardField(i, 'back', e.target.value)} placeholder="Definition/Back" style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none', background: 'var(--background)', color: 'var(--foreground)' }} />
                <button onClick={() => removeCard(i)} disabled={cards.length === 1} style={{ padding: '0 12px', borderRadius: '8px', border: '1px solid var(--gray-200)', background: 'var(--background)', cursor: cards.length === 1 ? 'not-allowed' : 'pointer', color: 'var(--danger)', fontSize: '18px' }}>&times;</button>
              </div>
            ))}
            <button onClick={addCard} style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px dashed var(--gray-300)', background: 'transparent', cursor: 'pointer', color: 'var(--gray-400)', fontSize: '13px', fontWeight: 600 }}>+ Add Card</button>
          </div>
        ) : (
          <div>
            <textarea value={bulkText} onChange={e => setBulkText(e.target.value)} placeholder={"Paste terms, one per line:\nTerm; Definition\nor\nTerm, Definition\nor\nTerm\tDefinition"} rows={10} style={{ width: '100%', padding: '12px 14px', borderRadius: '8px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none', resize: 'vertical', fontFamily: 'monospace', background: 'var(--background)', color: 'var(--foreground)' }} />
            {bulkText.trim() && <p style={{ fontSize: '12px', color: 'var(--gray-400)', marginTop: '4px' }}>{parseBulkImport(bulkText).length} cards detected</p>}
          </div>
        )}

        <button onClick={handleSubmit} disabled={!name.trim()} style={{ width: '100%', marginTop: '24px', padding: '14px', background: name.trim() ? 'var(--primary)' : 'var(--gray-200)', color: name.trim() ? 'white' : 'var(--gray-400)', borderRadius: '12px', border: 'none', cursor: name.trim() ? 'pointer' : 'not-allowed', fontSize: '16px', fontWeight: 700 }}>Create Deck</button>
      </main>
    </div>
  );
}
