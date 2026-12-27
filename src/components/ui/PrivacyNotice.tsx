"use client";

import { useRef } from 'react';
import { COMPANY } from '@/lib/constants';

/** Short line above a form's send button. The full privacy notice opens in a popup (Escape, the X and a click outside close it). */
export function PrivacyNotice() {
  const dialog = useRef<HTMLDialogElement>(null);
  const link = 'underline underline-offset-4';
  return (
    <div>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className={`theme-form-label min-h-11 cursor-pointer rounded text-sm text-neutral-600 ${link}`}
      >
        הפרטים לחזרה אליכם בלבד
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="privacy-notice-title"
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="theme-form-card m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-neutral-100 bg-white p-0 shadow-2xl backdrop:bg-black/60"
      >
        <div className="p-6">
          <div className="mb-3 flex items-center justify-between gap-4">
            <h4 id="privacy-notice-title" className="theme-form-title text-xl font-bold text-neutral-900">מה עושים עם הפרטים</h4>
            <button
              type="button"
              aria-label="סגירה"
              onClick={() => dialog.current?.close()}
              className="theme-form-label flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-700"
            >
              <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeWidth={2} d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>
          <div className="theme-form-label space-y-3 text-base leading-relaxed text-neutral-700">
            <p>הפרטים נשמרים אצל {COMPANY.fullName} ומשמשים רק לטיפול בפנייה שלכם. אין חובה חוקית למסור אותם, אבל בלי שם, טלפון והודעה לא נוכל לטפל בפנייה.</p>
            <p>הם נשמרים אצל ספקי המחשוב שמפעילים עבורנו את האתר ואת רשימת הפניות.</p>
            <p>
              אפשר לבקש לעיין בפרטים, לתקן או למחוק אותם:{' '}
              <a href={`tel:${COMPANY.phoneInternational}`} className={link}><bdi dir="ltr" className="whitespace-nowrap">{COMPANY.phone}</bdi></a>,{' '}
              <a href={`mailto:${COMPANY.email}`} className={link}><bdi dir="ltr">{COMPANY.email}</bdi></a>
            </p>
            <p><a href="/privacy" className={link}>מדיניות הפרטיות המלאה</a></p>
          </div>
        </div>
      </dialog>
    </div>
  );
}
