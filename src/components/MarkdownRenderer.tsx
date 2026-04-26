'use client';
import React from 'react';

function parseMarkdown(text: string): string {
  let html = text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="lang-$1">$2</code></pre>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/__(.+?)__/g, '<u>$1</u>')
    .replace(/~~(.+?)~~/g, '<del>$1</del>')
    .replace(/\n/g, '<br/>');
  return html;
}

export default function MarkdownRenderer({ content, style }: { content: string; style?: React.CSSProperties }) {
  return (
    <div
      style={{ lineHeight: 1.6, wordBreak: 'break-word', overflowWrap: 'break-word', ...style }}
      dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
    />
  );
}
