"use client";

import { setMotionOff, useMotionOff, useReducedMotion } from '@/lib/motion';

/** Stops and starts everything that moves by itself, on every page. It appears only at the top of the accessibility page. */
export function MotionToggle({ isDark }: { isDark: boolean }) {
  const off = useMotionOff();
  const reduced = useReducedMotion();
  const text = isDark ? 'text-white/80' : 'text-[#333]';

  if (reduced) return <p className={`text-lg ${text}`}>התנועה באתר כבר כבויה, לפי ההגדרה במכשיר שלכם.</p>;

  return (
    <div className="flex flex-col items-start gap-x-4 gap-y-3 sm:flex-row sm:items-center">
      <button
        type="button"
        onClick={() => setMotionOff(!off)}
        className="inline-flex min-h-12 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#b35f00] to-[#bf1a22] px-6 py-3 text-base font-bold text-white transition-shadow hover:shadow-lg"
      >
        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          {off ? <path d="M7 4v16l13-8z" /> : <path d="M6 4h4v16H6zM14 4h4v16h-4z" />}
        </svg>
        {off ? 'הפעל אנימציה' : 'השהה אנימציה'}
      </button>
      <p className={`text-lg ${text}`}>{off ? 'התנועה כבויה בכל האתר.' : 'הכפתור עוצר את התנועה בכל האתר.'}</p>
    </div>
  );
}
