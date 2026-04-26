'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Layers, Sparkles } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--gray-200)',
      padding: '0 16px', height: '56px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'var(--foreground)', fontWeight: 800, fontSize: '18px' }}>
        <Layers size={22} style={{ color: 'var(--primary)' }} /> FlashMind
      </Link>
      <div style={{ display: 'flex', gap: '4px' }}>
        <Link href="/decks" style={{
          padding: '6px 14px', borderRadius: '8px', textDecoration: 'none',
          fontSize: '13px', fontWeight: 600,
          color: pathname === '/decks' ? 'var(--primary)' : 'var(--gray-500)',
          background: pathname === '/decks' ? 'var(--primary-light)' : 'transparent',
        }}>Decks</Link>
        <Link href="/ai" style={{
          padding: '6px 14px', borderRadius: '8px', textDecoration: 'none',
          fontSize: '13px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px',
          color: pathname === '/ai' ? 'var(--primary)' : 'var(--gray-500)',
          background: pathname === '/ai' ? 'var(--primary-light)' : 'transparent',
        }}><Sparkles size={12} /> AI Tools</Link>
      </div>
    </nav>
  );
}
