'use client';
import MarkdownRenderer from './MarkdownRenderer';

interface Props {
  front: string;
  back: string;
  isFlipped: boolean;
  onFlip: () => void;
  showMastery?: boolean;
  masteryScore?: number;
}

export default function FlipCard({ front, back, isFlipped, onFlip, showMastery, masteryScore }: Props) {
  return (
    <div
      onClick={onFlip}
      style={{ height: '100%', perspective: '1000px', cursor: 'pointer' }}
    >
      <div style={{
        position: 'relative', width: '100%', height: '100%',
        transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        transformStyle: 'preserve-3d',
        transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
      }}>
        {/* Front */}
        <div style={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '32px', borderRadius: '16px',
          border: '1px solid var(--gray-200)', background: 'var(--background)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
        }}>
          <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Term</div>
          <MarkdownRenderer content={front} style={{ fontSize: '20px', fontWeight: 600, textAlign: 'center' }} />
          {showMastery && masteryScore !== undefined && (
            <div style={{ marginTop: '16px', fontSize: '12px', color: masteryScore >= 80 ? 'var(--success)' : masteryScore >= 40 ? 'var(--warning)' : 'var(--gray-400)' }}>
              Mastery: {masteryScore}%
            </div>
          )}
        </div>
        {/* Back */}
        <div style={{
          position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: '32px', borderRadius: '16px',
          border: '1px solid var(--primary)', background: 'var(--primary-light)',
          boxShadow: '0 4px 24px rgba(0,0,0,0.06)',
          transform: 'rotateY(180deg)',
        }}>
          <div style={{ fontSize: '11px', color: 'var(--primary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '1px' }}>Definition</div>
          <MarkdownRenderer content={back} style={{ fontSize: '18px', textAlign: 'center', color: 'var(--foreground)' }} />
        </div>
      </div>
    </div>
  );
}
