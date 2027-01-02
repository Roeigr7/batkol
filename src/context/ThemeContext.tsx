export type Theme = 'regular' | 'dark' | 'light';

/**
 * The site has one look, 'regular' (also the class on <html> in layout.tsx).
 * Visitors can't switch: a choice saved by the old floating button is ignored, so nobody is stuck in it.
 */
export function useTheme(): { theme: Theme } {
  return { theme: 'regular' };
}
