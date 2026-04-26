import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { topic, count } = await req.json();
    if (!topic) return NextResponse.json({ error: 'Topic is required' }, { status: 400 });

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Fallback: generate sample cards without AI
      const cards = generateFallbackCards(topic, count || 10);
      return NextResponse.json({ cards });
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [{
          role: 'system',
          content: 'You are a flashcard generator. Generate flashcards as a JSON array of objects with "front" (term/question) and "back" (definition/answer) fields. Return ONLY the JSON array, no other text.'
        }, {
          role: 'user',
          content: 'Generate ' + (count || 10) + ' flashcards about: ' + topic
        }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const cards = generateFallbackCards(topic, count || 10);
      return NextResponse.json({ cards });
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content || '[]';
    const match = content.match(/\[[\s\S]*\]/);
    const cards = match ? JSON.parse(match[0]) : generateFallbackCards(topic, count || 10);
    return NextResponse.json({ cards });
  } catch {
    const cards = generateFallbackCards('General', 5);
    return NextResponse.json({ cards });
  }
}

function generateFallbackCards(topic: string, count: number): { front: string; back: string }[] {
  const cards: { front: string; back: string }[] = [];
  for (let i = 1; i <= Math.min(count, 10); i++) {
    cards.push({
      front: topic + ' - Concept ' + i,
      back: 'Definition for concept ' + i + ' of ' + topic + '. Study this topic further to add more detailed cards.',
    });
  }
  return cards;
}
