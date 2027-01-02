"use client";

import { useState, useRef, useEffect } from 'react';
import { useTheme, Theme } from '@/context/ThemeContext';

const themeOptions: { value: Theme; label: string; icon: React.ReactNode }[] = [
  {
    value: 'regular',
    label: 'רגיל',
    icon: (
      <svg aria-hidden="true" className="w-4 h-4 md:w-5 md:h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="5" />
        <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
      </svg>
    ),
  },
  {
    value: 'dark',
    label: 'כהה',
    icon: (
      <svg aria-hidden="true" className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
      </svg>
    ),
  },
  {
    value: 'light',
    label: 'בהיר',
    icon: (
      <svg aria-hidden="true" className="w-4 h-4 md:w-5 md:h-5" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z" />
      </svg>
    ),
  },
];

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = () => {
    setIsOpen(false);
    buttonRef.current?.focus();
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  const currentTheme = themeOptions.find((t) => t.value === theme);

  return (
    <div ref={menuRef} className="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-[calc(1rem+env(safe-area-inset-left))] md:bottom-24 md:left-[calc(1.5rem+env(safe-area-inset-left))] z-50">
      {/* Theme Menu */}
      {isOpen && (
        <div
          className="absolute bottom-12 md:bottom-16 left-0 w-36 md:w-40 rounded-xl shadow-2xl overflow-hidden border theme-toggle-menu"
          role="group"
          aria-label="בחירת ערכת נושא"
        >
          {themeOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => {
                setTheme(option.value);
                close();
              }}
              className={`focus-inset w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors text-right theme-toggle-option ${
                theme === option.value
                  ? 'theme-toggle-option-active'
                  : ''
              }`}
              aria-pressed={theme === option.value}
            >
              <span className="flex-shrink-0">{option.icon}</span>
              <span>{option.label}</span>
              {theme === option.value && (
                <svg aria-hidden="true"
                  className="w-4 h-4 mr-auto text-accent"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Main Toggle Button */}
      <button
        ref={buttonRef}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-11 h-11 md:w-14 md:h-14 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all cursor-pointer group theme-toggle-button ${
          isOpen ? 'theme-toggle-button-open' : ''
        }`}
        aria-label="ערכת נושא"
        aria-expanded={isOpen}
      >
        <span className="transition-transform duration-300">
          {currentTheme?.icon}
        </span>
        
        {/* Tooltip */}
        <span className="absolute right-full mr-3 px-3 py-1.5 bg-neutral-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
          ערכת נושא
        </span>
      </button>
    </div>
  );
}

