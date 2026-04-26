import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'FlashMind - Smart Flashcard App',
  description: 'Study smarter with AI-powered flashcards',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
