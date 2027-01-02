"use client";

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

/** Calls back with the scroll position, at most once per frame, and once at the start. */
export function useScrollY(onScroll: (y: number) => void) {
  const callback = useRef(onScroll);
  useEffect(() => {
    callback.current = onScroll;
  });

  useEffect(() => {
    let frame = 0;
    const schedule = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        // Safari bounces past both ends of the page, which is not a change of direction
        const end = document.documentElement.scrollHeight - window.innerHeight;
        callback.current(Math.max(0, Math.min(window.scrollY, end)));
      });
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
}

const TOP_ZONE = 100; // always visible above this
const TRAVEL = 12; // smaller movements are a shaky thumb

// While the page scrolls to a link's target the bar stays, because the target stops right below it
let heldUntil = 0;
const holdBar = (ms: number) => {
  heldUntil = Math.max(heldUntil, performance.now() + ms);
};

/** True while the top bar should be out of the way: scrolling down hides it, scrolling up brings it back. */
export function useHideOnScroll(isLocked: () => boolean) {
  const [hidden, setHidden] = useState(false);
  const isHidden = useRef(false);
  const turn = useRef(0); // where the current direction started

  const set = useCallback((value: boolean) => {
    isHidden.current = value;
    setHidden(value);
  }, []);

  useEffect(() => {
    if (window.location.hash) holdBar(1000);
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.('a[href*="#"]')) holdBar(1000);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useScrollY((y) => {
    const held = performance.now() < heldUntil;
    if (held) holdBar(500); // a slow phone can pause for a moment in the middle
    if (held || y < TOP_ZONE || isLocked()) {
      turn.current = y;
      set(false);
    } else if (isHidden.current) {
      turn.current = Math.max(turn.current, y);
      if (turn.current - y >= TRAVEL) {
        turn.current = y;
        set(false);
      }
    } else {
      turn.current = Math.min(turn.current, y);
      if (y - turn.current >= TRAVEL) {
        turn.current = y;
        set(true);
      }
    }
  });

  return { hidden, show: useCallback(() => set(false), [set]) };
}

/** Scroll to a section and move the keyboard focus there too. */
function goTo(element: HTMLElement) {
  holdBar(1000);
  element.scrollIntoView();
  element.tabIndex = -1;
  element.focus({ preventScroll: true });
}

/** Click handler for links like "/#contact": scrolls when already on that page, otherwise opens it first. */
export function useHashNavigation() {
  const router = useRouter();
  const pathname = usePathname();

  return useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (!href.includes('#')) return;
    const [path, hash] = href.split('#');
    const targetPath = path || '/';
    e.preventDefault();

    if (pathname === targetPath) {
      const element = document.getElementById(hash);
      if (element) goTo(element);
      return;
    }

    router.push(targetPath);
    // The section appears once the page has loaded: look for it for up to 2 seconds
    const scrollToElement = (attempts = 0) => {
      const element = document.getElementById(hash);
      if (element) {
        goTo(element);
      } else if (attempts < 20) {
        setTimeout(() => scrollToElement(attempts + 1), 100);
      }
    };
    setTimeout(() => scrollToElement(), 50);
  }, [pathname, router]);
}
