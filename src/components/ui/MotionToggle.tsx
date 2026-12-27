"use client";

import { setMotionOff, useMotionOff } from '@/lib/motion';

/** Stops and starts everything that moves by itself. Hidden when the visitor's device already asks for reduced motion. */
export function MotionToggle() {
  const off = useMotionOff();
  return (
    <button
      type="button"
      onClick={() => setMotionOff(!off)}
      aria-label={off ? 'הפעל אנימציה' : 'השהה אנימציה'}
      className="theme-nav-button flex motion-reduce:hidden w-11 h-11 shrink-0 items-center justify-center rounded-full border border-neutral-300 bg-white/90 text-neutral-600 hover:border-[#d97e00] hover:text-accent transition-colors cursor-pointer"
    >
      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        {off ? <path d="M7 4v16l13-8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
      </svg>
    </button>
  );
}
