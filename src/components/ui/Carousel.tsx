'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronSideIcon } from './Icons';

type CarouselProps = {
  children: ReactNode;
  /** Accessible name for the region, e.g. "ביקורות לקוחות" */
  label: string;
  /** Tailwind classes for the width of each slide (set on the track via CSS var) */
  className?: string;
  /** Classes that control where the arrow buttons show (default: md and up) */
  arrowsClassName?: string;
};

/**
 * Native scroll-snap carousel. Touch users swipe (no arrows on phones, the next
 * card peeks in so it is obvious there is more). From md up, two arrow buttons.
 * No library, works without JavaScript, respects reduced motion.
 */
export function Carousel({ children, label, className = '', arrowsClassName = 'md:flex' }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    // RTL: scrollLeft is 0 at the start and negative towards the end
    const x = Math.abs(el.scrollLeft);
    setAtStart(x < 8);
    setAtEnd(x + el.clientWidth >= el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [update]);

  const go = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const step = first ? first.offsetWidth + 20 : el.clientWidth * 0.8;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // In RTL, "next" moves towards negative scrollLeft
    el.scrollBy({ left: -dir * step, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative" role="region" aria-roledescription="קרוסלה" aria-label={label}>
      <div ref={track} className={`snap-track relative ${className}`} tabIndex={0}>
        {children}
      </div>
      <div className={`container-site mt-4 hidden justify-end gap-2 ${arrowsClassName}`}>
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={atStart}
          aria-label="הקודם"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-fg transition-colors hover:border-accent disabled:opacity-40"
        >
          <ChevronSideIcon className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={atEnd}
          aria-label="הבא"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-surface text-fg transition-colors hover:border-accent disabled:opacity-40"
        >
          <ChevronSideIcon className="h-5 w-5 rotate-180" />
        </button>
      </div>
    </div>
  );
}
