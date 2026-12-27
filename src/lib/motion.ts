"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import type { Swiper as SwiperType } from 'swiper';
import type { A11yOptions } from 'swiper/types';
import { MOTION_KEY } from './motion-init';

/**
 * One switch for everything on the site that moves by itself.
 * It is the `motion-off` class on <html>, remembered in localStorage and set before first paint by motionInitScript.
 * The switch itself is only on the accessibility page (Roei's decision): no pause button beside the motion.
 * Every endless animation or autoplay added later must respect it (CSS: `html.motion-off`, carousels: useAutoplay).
 */
const EVENT = 'motionchange';

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
};

export const useMotionOff = () =>
  useSyncExternalStore(subscribe, () => document.documentElement.classList.contains('motion-off'), () => false);

export function setMotionOff(off: boolean) {
  document.documentElement.classList.toggle('motion-off', off);
  try {
    localStorage.setItem(MOTION_KEY, off ? 'off' : 'on');
  } catch {
    // Storage is blocked: the choice still holds for this page
  }
  window.dispatchEvent(new Event(EVENT));
}

const REDUCED = '(prefers-reduced-motion: reduce)';
export const useReducedMotion = () =>
  useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia(REDUCED);
      query.addEventListener('change', onChange);
      return () => query.removeEventListener('change', onChange);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

/** Runs a carousel's autoplay, resting while the mouse or the keyboard focus is on it. Spread the result on its wrapper. */
export function useAutoplay(swiperRef: RefObject<SwiperType | null>) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const motionOff = useMotionOff();
  const reduced = useReducedMotion();
  const play = !motionOff && !reduced && !hovered && !focused;

  useEffect(() => {
    const autoplay = swiperRef.current?.autoplay;
    if (play) autoplay?.start();
    else autoplay?.stop();
  }, [play, swiperRef]);

  return {
    onPointerEnter: (e: React.PointerEvent) => setHovered(e.pointerType === 'mouse'),
    onPointerLeave: () => setHovered(false),
    onFocus: (e: React.FocusEvent) => setFocused(e.target.matches(':focus-visible')),
    onBlur: () => setFocused(false),
  };
}

/** Screen reader texts for a carousel. */
export const carouselA11y = (label: string): A11yOptions => ({
  containerMessage: label,
  containerRole: 'group',
  containerRoleDescriptionMessage: 'קרוסלה',
  slideLabelMessage: '{{index}} מתוך {{slidesLength}}',
  paginationBulletMessage: 'מעבר לפריט {{index}}',
});

/**
 * Binds a carousel to the dots in its own section. While the page streams in, a second copy of the section can exist for a moment,
 * and Swiper's own selector lookup could then pick the wrong one and leave the visible dots empty. Pass as onBeforeInit.
 */
export const ownDots = (selector: string) => (swiper: SwiperType) => {
  const dots = swiper.el.closest('section')?.querySelector<HTMLElement>(selector);
  if (!dots) return;
  // originalParams too: Swiper copies them back over params when no breakpoint applies (phones)
  for (const { pagination } of [swiper.params, swiper.originalParams]) {
    if (typeof pagination === 'object') pagination.el = dots;
  }
};
