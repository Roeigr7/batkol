"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Theme = 'regular' | 'dark' | 'light';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

/**
 * Runs in <head> before the page paints, so the saved theme class is on <html>
 * immediately and the page is still fully server-rendered (visible to search engines).
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='dark'&&t!=='light'&&t!=='regular')t='regular';document.documentElement.classList.add('theme-'+t);}catch(e){document.documentElement.classList.add('theme-regular');}})();`;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('regular');
  const [loaded, setLoaded] = useState(false);

  // Load the saved theme after hydration
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    if (savedTheme && ['regular', 'dark', 'light'].includes(savedTheme)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- restore the saved theme after hydration
      setTheme(savedTheme);
    }
    setLoaded(true);
  }, []);

  // Apply theme to document and remember it
  useEffect(() => {
    if (!loaded) return;
    const html = document.documentElement;
    html.classList.remove('theme-regular', 'theme-dark', 'theme-light');
    html.classList.add(`theme-${theme}`);
    localStorage.setItem('theme', theme);
  }, [theme, loaded]);

  // Always render children: returning null here used to hide the whole site from crawlers.
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
