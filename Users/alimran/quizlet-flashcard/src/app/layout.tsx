import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlashMind - Smart Flashcard App",
  description: "Study smarter with AI-powered flashcards, spaced repetition, and interactive tests",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen" style={{ background: 'var(--background)', color: 'var(--foreground)' }}>
        {children}
      </body>
    </html>
  );
}