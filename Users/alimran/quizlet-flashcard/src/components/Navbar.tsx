'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Layers, Sparkles } from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav style={{
      background: 'var(--background)',
      borderBottom: '1px solid var(--gray-200)',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backdropFilter: 'blur(10px)',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '0 16px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '64px',
      }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '18px',
          }}>
            F
          </div>
          <span style={{
            fontWeight: 700,
            fontSize: '20px',
            color: 'var(--foreground)',
          }}>
            FlashMind
          </span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <NavLink href="/" active={isActive('/')}>
            <Home size={18} />
            <span>Home</span>
          </NavLink>
          <NavLink href="/decks" active={isActive('/decks')}>
            <Layers size={18} />
            <span>Decks</span>
          </NavLink>
          <NavLink href="/ai" active={isActive('/ai')}>
            <Sparkles size={18} />
            <span>AI Tools</span>
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      style={{
        textDecoration: 'none',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        padding: '8px 14px',
        borderRadius: '8px',
        fontSize: '14px',
        fontWeight: active ? 600 : 500,
        color: active ? 'var(--primary)' : 'var(--gray-500)',
        background: active ? 'var(--primary-light)' : 'transparent',
        transition: 'all 0.2s',
      }}
    >
      {children}
    </Link>
  );
}