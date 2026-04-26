'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { createDeck, createCards } from '@/lib/storage';
import { Sparkles, Loader, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AIPage() {
  const router = useRouter();
  const [topic, setTopic] = useState('');
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState<{ front: string; back: string }[]>([]);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    setLoading(true); setError(''); setGenerated([]);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: topic.trim(), count }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error || 'Generation failed'); }
      const data = await res.json();
      if (data.cards && data.cards.length > 0) setGenerated(data.cards);
      else throw new Error('No cards generated');
    } catch (e: unknown) { setError(e instanceof Error ? e.message : 'Failed to generate cards. Make sure the API key is configured.'); }
    finally { setLoading(false); }
  };

  const handleCreateDeck = () => {
    if (generated.length === 0) return;
    const deck = createDeck('AI: ' + topic.trim());
    createCards(deck.id, generated);
    router.push('/decks/' + deck.id);
  };

  return (
    <div style={{ minHeight: '100vh' }}><Navbar />
      <main style={{ maxWidth: '700px', margin: '0 auto', padding: '32px 16px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}><Sparkles size={28} style={{ color: 'var(--secondary)' }} /> AI Flashcard Generator</h1>
        <p style={{ color: 'var(--gray-400)', marginBottom: '24px' }}>Enter a topic and let AI generate flashcards for you!</p>

        <div style={{ padding: '24px', borderRadius: '16px', border: '1px solid var(--gray-200)', background: 'var(--background)', marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Topic / Subject *</label>
          <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder="e.g., JavaScript closures, World War II, Organic Chemistry" style={{ width: '100%', padding: '12px 14px', borderRadius: '10px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none', marginBottom: '12px', background: 'var(--background)', color: 'var(--foreground)' }} />
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Number of Cards</label>
          <input type="number" value={count} onChange={e => setCount(Math.max(1, Math.min(50, parseInt(e.target.value) || 5)))} min={1} max={50} style={{ width: '80px', padding: '10px 14px', borderRadius: '10px', border: '1px solid var(--gray-200)', fontSize: '14px', outline: 'none', marginBottom: '16px', background: 'var(--background)', color: 'var(--foreground)' }} />
          <button onClick={handleGenerate} disabled={!topic.trim() || loading} style={{ width: '100%', padding: '14px', background: !topic.trim() || loading ? 'var(--gray-200)' : 'var(--secondary)', color: !topic.trim() || loading ? 'var(--gray-400)' : 'white', borderRadius: '12px', border: 'none', cursor: !topic.trim() || loading ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
            {loading ? <><span className="animate-spin" style={{ display: 'inline-block' }}><Loader size={18} /></span> Generating...</> : <><Sparkles size={18} /> Generate Flashcards</>}
          </button>
        </div>

        {error && <div style={{ padding: '14px', borderRadius: '12px', background: 'var(--danger-light)', color: 'var(--danger)', fontSize: '14px', marginBottom: '16px' }}>{error}</div>}

        {generated.length > 0 && (
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '12px' }}>Generated {generated.length} Cards</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '20px', maxHeight: '400px', overflowY: 'auto' }}>
              {generated.map((c, i) => (
                <div key={i} style={{ padding: '12px 16px', borderRadius: '10px', border: '1px solid var(--gray-200)', background: 'var(--background)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                  <div><span style={{ fontSize: '11px', color: 'var(--gray-400)', textTransform: 'uppercase' }}>Term</span><div style={{ fontSize: '14px', fontWeight: 500 }}>{c.front}</div></div>
                  <div><span style={{ fontSize: '11px', color: 'var(--gray-400)', textTransform: 'uppercase' }}>Definition</span><div style={{ fontSize: '14px', fontWeight: 500 }}>{c.back}</div></div>
                </div>
              ))}
            </div>
            <button onClick={handleCreateDeck} style={{ width: '100%', padding: '14px', background: 'var(--success)', color: 'white', borderRadius: '12px', border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>Create Deck with These Cards <ArrowRight size={18} /></button>
          </div>
        )}
      </main>
    </div>
  );
}
