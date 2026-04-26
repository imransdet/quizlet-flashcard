'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { createDeck } from '@/lib/storage';
import { ArrowLeft, Save } from 'lucide-react';
import Link from 'next/link';

export default function NewDeckPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Deck name is required');
      return;
    }
    const deck = createDeck(name.trim(), description.trim());
    router.push(`/decks/${deck.id}`);
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '600px', margin: '0 auto', padding: '32px 16px' }}>
        <Link href="/decks" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--gray-500)', textDecoration: 'none', marginBottom: '24px', fontSize: '14px' }}>
          <ArrowLeft size={16} /> Back to Decks
        </Link>

        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '24px' }}>Create New Deck</h1>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: 'var(--foreground)' }}>
              Deck Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setError(''); }}
              placeholder="e.g., Biology Chapter 5"
              style={{
                width: '100%', padding: '12px 16px',
                borderRadius: '10px', border: `2px solid ${error ? 'var(--danger)' : 'var(--gray-200)'}`,
                background: 'var(--background)', color: 'var(--foreground)',
                fontSize: '15px', outline: 'none',
              }}
              autoFocus
            />
            {error && <p style={{ color: 'var(--danger)', fontSize: '13px', marginTop: '4px' }}>{error}</p>}
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '14px', fontWeight: 600, marginBottom: '8px', color: 'var(--foreground)' }}>
              Description (optional)
            </label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="What is this deck about?"
              rows={3}
              style={{
                width: '100%', padding: '12px 16px',
                borderRadius: '10px', border: '2px solid var(--gray-200)',
                background: 'var(--background)', color: 'var(--foreground)',
                fontSize: '15px', outline: 'none', resize: 'vertical',
                fontFamily: 'inherit',
              }}
            />
          </div>

          <button type="submit" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
            width: '100%', padding: '14px',
            background: 'var(--primary)', color: 'white',
            borderRadius: '12px', border: 'none', cursor: 'pointer',
            fontSize: '16px', fontWeight: 700,
          }}>
            <Save size={18} /> Create Deck
          </button>
        </form>
      </main>
    </div>
  );
}