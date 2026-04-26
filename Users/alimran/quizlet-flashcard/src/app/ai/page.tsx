'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { createDeck, createCards, getDecks } from '@/lib/storage';
import { Sparkles, FileText, Lightbulb, Upload, ArrowRight, Loader2, BookOpen } from 'lucide-react';
import Link from 'next/link';

export default function AIToolsPage() {
  const router = useRouter();

  // Auto-generate state
  const [inputText, setInputText] = useState('');
  const [deckName, setDeckName] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedCards, setGeneratedCards] = useState<{ front: string; back: string }[]>([]);
  const [error, setError] = useState('');

  // AI Hint state
  const [hintTerm, setHintTerm] = useState('');
  const [hintDefinition, setHintDefinition] = useState('');
  const [hintResult, setHintResult] = useState('');
  const [isGeneratingHint, setIsGeneratingHint] = useState(false);

  const handleAutoGenerate = async () => {
    if (!inputText.trim()) {
      setError('Please paste some text to generate flashcards from');
      return;
    }
    if (!deckName.trim()) {
      setError('Please enter a deck name');
      return;
    }

    setIsGenerating(true);
    setError('');
    setGeneratedCards([]);

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Extract key concepts from text using simple heuristics
    const cards = generateCardsFromText(inputText.trim());
    if (cards.length === 0) {
      setError('Could not extract enough concepts from the text. Try providing more structured content with clear terms and definitions.');
      setIsGenerating(false);
      return;
    }

    setGeneratedCards(cards);
    setIsGenerating(false);
  };

  const handleSaveCards = () => {
    if (!deckName.trim() || generatedCards.length === 0) return;
    const deck = createDeck(deckName.trim(), `Auto-generated from text (${generatedCards.length} cards)`);
    createCards(deck.id, generatedCards);
    router.push(`/decks/${deck.id}`);
  };

  const handleGenerateHint = async () => {
    if (!hintTerm.trim() || !hintDefinition.trim()) return;
    setIsGeneratingHint(true);
    setHintResult('');

    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 1000));

    const hint = generateContextualHint(hintTerm.trim(), hintDefinition.trim());
    setHintResult(hint);
    setIsGeneratingHint(false);
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      <Navbar />
      <main style={{ maxWidth: '800px', margin: '0 auto', padding: '32px 16px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
          <Sparkles size={28} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }} />
          AI Tools
        </h1>
        <p style={{ color: 'var(--gray-400)', marginBottom: '32px' }}>
          Use AI to generate flashcards, get study hints, and learn faster
        </p>

        {/* Auto-Generator Section */}
        <section style={{
          border: '1px solid var(--gray-200)', borderRadius: '16px',
          padding: '24px', marginBottom: '24px', background: 'var(--background)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'var(--primary-light)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <FileText size={18} style={{ color: 'var(--primary)' }} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700 }}>Auto-Generate Flashcards</h2>
              <p style={{ fontSize: '13px', color: 'var(--gray-400)' }}>Paste text and AI will extract key terms and definitions</p>
            </div>
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Deck Name</label>
            <input
              type="text"
              value={deckName}
              onChange={e => { setDeckName(e.target.value); setError(''); }}
              placeholder="e.g., Biology Chapter 5"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '8px',
                border: '1px solid var(--gray-200)', background: 'var(--background)',
                color: 'var(--foreground)', fontSize: '14px', outline: 'none',
              }}
            />
          </div>

          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Source Text</label>
            <textarea
              value={inputText}
              onChange={e => { setInputText(e.target.value); setError(''); }}
              placeholder={"Paste your notes, textbook content, or any text here...\n\nExample:\nPhotosynthesis is the process by which plants convert light energy into chemical energy. Chlorophyll is the green pigment that absorbs sunlight. Stomata are tiny pores on leaves that allow gas exchange."}
              rows={8}
              style={{
                width: '100%', padding: '12px 14px', borderRadius: '8px',
                border: '1px solid var(--gray-200)', background: 'var(--background)',
                color: 'var(--foreground)', fontSize: '14px', outline: 'none',
                resize: 'vertical', fontFamily: 'inherit', lineHeight: 1.6,
              }}
            />
          </div>

          {error && <p style={{ color: 'var(--danger)', fontSize: '13px', marginBottom: '8px' }}>{error}</p>}

          <button
            onClick={handleAutoGenerate}
            disabled={isGenerating}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              width: '100%', padding: '12px',
              background: isGenerating ? 'var(--gray-200)' : 'var(--primary)',
              color: isGenerating ? 'var(--gray-400)' : 'white',
              borderRadius: '10px', border: 'none', cursor: isGenerating ? 'not-allowed' : 'pointer',
              fontWeight: 700, fontSize: '14px',
            }}
          >
            {isGenerating ? (
              <><Loader2 size={16} className="animate-spin" /> Generating...</>
            ) : (
              <><Sparkles size={16} /> Generate Flashcards</>
            )}
          </button>

          {/* Generated cards preview */}
          {generatedCards.length > 0 && (
            <div className="animate-fade-in" style={{ marginTop: '20px' }}>
              <h3 style={{ fontWeight: 600, marginBottom: '12px' }}>
                Generated {generatedCards.length} Cards
              </h3>
              <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '12px' }}>
                {generatedCards.map((card, i) => (
                  <div key={i} style={{
                    display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
                    padding: '10px 14px', borderBottom: '1px solid var(--gray-100)',
                    fontSize: '13px',
                  }}>
                    <div><strong style={{ color: 'var(--gray-400)' }}>Term:</strong> {card.front}</div>
                    <div><strong style={{ color: 'var(--gray-400)' }}>Def:</strong> {card.back}</div>
                  </div>
                ))}
              </div>
              <button
                onClick={handleSaveCards}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                  width: '100%', padding: '12px',
                  background: 'var(--success)', color: 'white',
                  borderRadius: '10px', border: 'none', cursor: 'pointer',
                  fontWeight: 700, fontSize: '14px',
                }}
              >
                <Upload size={16} /> Save to Deck "{deckName}"
              </button>
            </div>
          )}
        </section>

        {/* AI Hint Section */}
        <section style={{
          border: '1px solid var(--gray-200)', borderRadius: '16px',
          padding: '24px', marginBottom: '24px', background: 'var(--background)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '10px',
              background: 'var(--warning-light)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <Lightbulb size={18} style={{ color: 'var(--warning)' }} />
            </div>
            <div>
              <h2 style={{ fontSize: '18px', fontWeight: 700 }}>AI Hint Generator</h2>
              <p style={{ fontSize: '13px', color: 'var(--gray-400)' }}>Get a simpler explanation for any term</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Term</label>
              <input
                type="text"
                value={hintTerm}
                onChange={e => setHintTerm(e.target.value)}
                placeholder="e.g., Photosynthesis"
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid var(--gray-200)', background: 'var(--background)',
                  color: 'var(--foreground)', fontSize: '14px', outline: 'none',
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px' }}>Definition</label>
              <input
                type="text"
                value={hintDefinition}
                onChange={e => setHintDefinition(e.target.value)}
                placeholder="e.g., Process by which plants make food"
                style={{
                  width: '100%', padding: '10px 14px', borderRadius: '8px',
                  border: '1px solid var(--gray-200)', background: 'var(--background)',
                  color: 'var(--foreground)', fontSize: '14px', outline: 'none',
                }}
              />
            </div>
          </div>

          <button
            onClick={handleGenerateHint}
            disabled={isGeneratingHint || !hintTerm.trim() || !hintDefinition.trim()}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              width: '100%', padding: '12px',
              background: isGeneratingHint ? 'var(--gray-200)' : 'var(--warning)',
              color: isGeneratingHint ? 'var(--gray-400)' : 'white',
              borderRadius: '10px', border: 'none',
              cursor: isGeneratingHint || !hintTerm.trim() || !hintDefinition.trim() ? 'not-allowed' : 'pointer',
              fontWeight: 700, fontSize: '14px',
            }}
          >
            {isGeneratingHint ? (
              <><Loader2 size={16} className="animate-spin" /> Thinking...</>
            ) : (
              <><Lightbulb size={16} /> Generate Hint</>
            )}
          </button>

          {hintResult && (
            <div className="animate-fade-in" style={{
              marginTop: '16px', padding: '16px', borderRadius: '12px',
              background: 'var(--warning-light)', border: '1px solid var(--warning)',
            }}>
              <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--warning)', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                💡 Simpler Explanation
              </div>
              <div style={{ fontSize: '15px', lineHeight: 1.6, color: 'var(--foreground)' }}>
                {hintResult}
              </div>
            </div>
          )}
        </section>

        {/* Quick Tips */}
        <section style={{
          border: '1px solid var(--gray-200)', borderRadius: '16px',
          padding: '24px', background: 'var(--background)',
        }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '16px' }}>
            <BookOpen size={18} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '8px' }} />
            Tips for Best AI Results
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            {[
              { title: 'Structured Text', desc: 'Use clear sentences with defined terms and concepts' },
              { title: 'One Concept Per Line', desc: 'Break complex paragraphs into individual facts' },
              { title: 'Include Context', desc: 'More context leads to better card generation' },
              { title: 'Review Generated', desc: 'Always review AI-generated cards for accuracy' },
            ].map((tip, i) => (
              <div key={i} style={{
                padding: '14px', borderRadius: '10px', background: 'var(--gray-50)',
                border: '1px solid var(--gray-200)',
              }}>
                <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '4px' }}>{tip.title}</div>
                <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>{tip.desc}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

// ========================
// AI Card Generation Logic
// ========================

function generateCardsFromText(text: string): { front: string; back: string }[] {
  const cards: { front: string; back: string }[] = [];
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 10);

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    // Pattern 1: "X is Y" / "X are Y"
    const isMatch = trimmed.match(/^(.+?)\s+(?:is|are)\s+(.+)$/i);
    if (isMatch) {
      cards.push({ front: capitalize(isMatch[1].trim()), back: capitalize(isMatch[2].trim()) });
      continue;
    }

    // Pattern 2: "X refers to Y" / "X means Y" / "X describes Y"
    const refersMatch = trimmed.match(/^(.+?)\s+(?:refers to|means|describes|involves|represents)\s+(.+)$/i);
    if (refersMatch) {
      cards.push({ front: capitalize(refersMatch[1].trim()), back: capitalize(refersMatch[2].trim()) });
      continue;
    }

    // Pattern 3: "X - Y" or "X: Y" or "X — Y"
    const dashMatch = trimmed.match(/^(.+?)\s*[-—:]\s*(.+)$/);
    if (dashMatch && dashMatch[1].trim().length < 60 && dashMatch[2].trim().length > 10) {
      cards.push({ front: capitalize(dashMatch[1].trim()), back: capitalize(dashMatch[2].trim()) });
      continue;
    }

    // Pattern 4: Process/Concept naming - extract from "The process of X" or "The concept of X"
    const processMatch = trimmed.match(/^(?:the\s+)?(?:process|concept|method|technique|principle|theory)\s+of\s+(.+?)(?:\s+(?:is|are|involves|where|which|that))\s+(.+)$/i);
    if (processMatch) {
      cards.push({
        front: `What is the ${processMatch[1].trim().split(' ')[0]} of ${processMatch[1].trim()}?`,
        back: capitalize(processMatch[2].trim()),
      });
      continue;
    }

    // Pattern 5: General sentence -> create a fill-in-blank style card
    if (trimmed.length > 20 && trimmed.length < 200) {
      const words = trimmed.split(/\s+/);
      if (words.length >= 5) {
        // Find a key word (noun-like, longer words)
        const keyWordIndex = words.findIndex((w, i) => i > 0 && i < words.length - 1 && w.length > 4 && /^[a-zA-Z]+$/.test(w));
        if (keyWordIndex !== -1) {
          const keyWord = words[keyWordIndex];
          const blanked = [...words];
          blanked[keyWordIndex] = '______';
          cards.push({
            front: `Fill in the blank: ${capitalize(blanked.join(' '))}`,
            back: capitalize(keyWord),
          });
        }
      }
    }
  }

  // Remove duplicates and limit
  const seen = new Set<string>();
  return cards.filter(c => {
    const key = c.front.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 15);
}

function generateContextualHint(term: string, definition: string): string {
  const hints: string[] = [];

  // Generate analogy-based hints
  hints.push(`Think of "${term}" like this: ${createAnalogy(term, definition)}`);

  // Generate a simpler breakdown
  const words = definition.split(/\s+/);
  if (words.length > 8) {
    hints.push(`In simple terms: ${simplifyDefinition(definition)}`);
  }

  // Memory tip
  hints.push(`Memory tip: Try to remember that ${term.toLowerCase()} ${getMemoryTrigger(definition)}`);

  return hints.join('\n\n');
}

function createAnalogy(term: string, definition: string): string {
  const defLower = definition.toLowerCase();

  if (defLower.includes('process') || defLower.includes('convert')) {
    return `it's like a factory that takes raw materials and transforms them into something new. Just like a bakery turns flour and water into bread, ${term.toLowerCase()} transforms inputs into outputs.`;
  }
  if (defLower.includes('store') || defLower.includes('hold') || defLower.includes('contain')) {
    return `it's like a container or storage box. Just like a backpack holds your books, ${term.toLowerCase()} holds ${defLower.includes('energy') ? 'energy' : 'information'}.`;
  }
  if (defLower.includes('protect') || defLower.includes('defend') || defLower.includes('guard')) {
    return `it's like a shield or security guard. Just like a helmet protects your head, ${term.toLowerCase()} provides protection.`;
  }
  if (defLower.includes('connect') || defLower.includes('link') || defLower.includes('join')) {
    return `it's like a bridge that connects two places. ${term.charAt(0).toUpperCase() + term.slice(1)} connects different parts together.`;
  }
  if (defLower.includes('produce') || defLower.includes('create') || defLower.includes('generate')) {
    return `it's like a machine that makes something. ${term.charAt(0).toUpperCase() + term.slice(1)} is the creator or producer in this context.`;
  }

  return `it relates to ${definition.split(',')[0].toLowerCase()}. The key thing to remember is the connection between "${term}" and what it does.`;
}

function simplifyDefinition(definition: string): string {
  // Remove complex qualifiers and simplify
  let simplified = definition
    .replace(/which is/g, '(= ')
    .replace(/that is/g, '(= ')
    .replace(/consisting of/g, 'made of')
    .replace(/utilizing/g, 'using')
    .replace(/facilitating/g, 'helping with')
    .replace(/subsequently/g, 'then')
    .replace(/fundamentally/g, 'basically');

  // Take first main clause
  const firstClause = simplified.split(/[;,]/)[0];
  return firstClause.length > 20 ? firstClause : simplified.split('.')[0];
}

function getMemoryTrigger(definition: string): string {
  const defLower = definition.toLowerCase();
  if (defLower.includes('energy')) return 'has to do with ENERGY';
  if (defLower.includes('cell')) return 'is related to CELLS';
  if (defLower.includes('data')) return 'deals with DATA';
  if (defLower.includes('system')) return 'is a SYSTEM';
  if (defLower.includes('chemical')) return 'involves CHEMICAL reactions';
  return 'is about ' + definition.split(' ').slice(0, 3).join(' ');
}

function capitalize(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}