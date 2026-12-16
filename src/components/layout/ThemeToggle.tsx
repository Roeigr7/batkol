"use client";

import { useTheme, Theme } from '@/context/ThemeContext';

const ORDER: Theme[] = ['regular', 'dark', 'light'];
const LABEL: Record<Theme, string> = { regular: 'משולב', dark: 'כהה', light: 'בהיר' };

/** One button in the header that cycles the colour theme: mixed, dark, light. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length];

  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-fg transition-colors hover:border-accent ${className}`}
      aria-label={`ערכת צבעים: ${LABEL[theme]}. לחצו למעבר ל${LABEL[next]}`}
      title={`ערכת צבעים: ${LABEL[theme]}`}
    >
      {theme === 'dark' ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      ) : theme === 'light' ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4.5" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth={2} />
          <path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor" />
        </svg>
      )}
    </button>
  );
}
