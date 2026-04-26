'use client';

import { useState } from 'react';
import MarkdownRenderer from './MarkdownRenderer';

interface FlipCardProps {
  front: string;
  back: string;
  isFlipped: boolean;
  onFlip: () => void;
  showMastery?: boolean;
  masteryScore?: number;
}

export default function FlipCard({ front, back, isFlipped, onFlip, showMastery, masteryScore }: FlipCardProps) {
  return (
    <div className="flip-card" style={{ width: '100%', height: '100%', minHeight: '300px', cursor: 'pointer' }}
      onClick={onFlip}
    >
      <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`}>
        {/* Front */}
        <div className="flip-card-front"
          style={{
            background: 'var(--background)',
            border: '2px solid var(--gray-200)',
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '32px',
            position: 'relative',
            overflow: 'auto',
          }}
        >
          {showMastery && masteryScore !== undefined && (
            <div style={{
              position: 'absolute',
              top: '12px',
              right: '12px',
              padding: '4px 10px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 600,
              background: masteryScore >= 80 ? 'var(--success-light)' : masteryScore >= 40 ? 'var(--warning-light)' : 'var(--danger-light)',
              color: masteryScore >= 80 ? 'var(--success)' : masteryScore >= 40 ? 'var(--warning)' : 'var(--danger)',
            }}>
              {masteryScore}%
            </div>
          )}
          <div style={{ fontSize: '12px', color: 'var(--gray-400)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Term
          </div>
          <div style={{ fontSize: '24px', fontWeight: 600, textAlign: 'center', maxWidth: '100%', overflowWrap: 'break-word' }}>
            <MarkdownRenderer content={front} />
          </div>
          <div style={{ position: 'absolute', bottom: '16px', fontSize: '13px', color: 'var(--gray-400)' }}>
            Click to flip
          </div>
        </div>

        {/* Back */}
        <div className="flip-card-back"
          style={{
            background: 'var(--primary-light)',
            border: '2px solid var(--primary)',
            borderRadius: '16px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '32px',
            position: 'relative',
            overflow: 'auto',
          }}
        >
          <div style={{ fontSize: '12px', color: 'var(--primary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>
            Definition
          </div>
          <div style={{ fontSize: '20px', textAlign: 'center', maxWidth: '100%', overflowWrap: 'break-word' }}>
            <MarkdownRenderer content={back} />
          </div>
          <div style={{ position: 'absolute', bottom: '16px', fontSize: '13px', color: 'var(--primary)' }}>
            Click to flip back
          </div>
        </div>
      </div>
    </div>
  );
}