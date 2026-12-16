'use client';

import { useState } from 'react';
import { EXPERTISE_ICONS } from '@/lib/constants';

type Status = 'idle' | 'loading' | 'success' | 'error';

const inputClass =
  'w-full min-h-12 rounded-xl border border-line bg-bg px-4 py-3 text-base text-fg placeholder:text-muted/80 outline-none transition-[border-color,box-shadow] focus:border-accent focus:shadow-[0_0_0_3px_rgba(242,154,51,0.25)] disabled:opacity-60';

export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStatus('loading');
    setError('');
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: 'f0b9d4a6-dabc-41e8-89a3-12abc1fff6e5',
          subject: `פנייה חדשה מאתר בת-קול - ${data.get('name')}`,
          from_name: 'אתר בת-קול',
          name: data.get('name'),
          phone: data.get('phone'),
          service: data.get('service') || 'לא צוין',
          message: data.get('message') || 'לא צוין',
          botcheck: data.get('botcheck'),
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message || 'שגיאה בשליחה');
      setStatus('success');
      form.reset();
    } catch {
      setStatus('error');
      setError('ההודעה לא נשלחה. נסו שוב, או התקשרו אלינו ונטפל מיד.');
    }
  }

  if (status === 'success') {
    return (
      <div className="card p-6 text-center sm:p-8" role="status">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0e7a3f] text-white">
          <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <p className="mt-4 text-xl font-bold text-fg">הפרטים התקבלו, תודה!</p>
        <p className="mt-2 text-muted">נחזור אליכם בהקדם, בשעות הפעילות.</p>
        <button type="button" className="btn btn-ghost mt-6" onClick={() => setStatus('idle')}>
          שליחת פנייה נוספת
        </button>
      </div>
    );
  }

  const busy = status === 'loading';

  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5 sm:p-8" noValidate={false}>
      <div>
        <h3 className="text-xl font-bold text-fg sm:text-2xl">השאירו פרטים ונחזור אליכם</h3>
        <p className="mt-1 text-muted">הצעת מחיר ללא עלות וללא התחייבות.</p>
      </div>

      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="mb-1.5 block font-medium text-fg">
            שם מלא <span aria-hidden="true" className="text-accent">*</span>
          </label>
          <input id="cf-name" name="name" type="text" autoComplete="name" required disabled={busy} className={inputClass} />
        </div>
        <div>
          <label htmlFor="cf-phone" className="mb-1.5 block font-medium text-fg">
            טלפון <span aria-hidden="true" className="text-accent">*</span>
          </label>
          <input
            id="cf-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            pattern="[0-9+\-\s]{9,15}"
            title="מספר טלפון, למשל 050-1234567"
            disabled={busy}
            dir="ltr"
            className={`${inputClass} text-right`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="cf-service" className="mb-1.5 block font-medium text-fg">במה נוכל לעזור?</label>
        <select id="cf-service" name="service" disabled={busy} className={inputClass} defaultValue="">
          <option value="">בחרו מערכת (לא חובה)</option>
          {EXPERTISE_ICONS.map((p) => (
            <option key={p.slug} value={p.title}>{p.title}</option>
          ))}
          <option value="בדיקה או תחזוקה שנתית">בדיקה או תחזוקה שנתית</option>
          <option value="אחר">אחר</option>
        </select>
      </div>

      <div>
        <label htmlFor="cf-message" className="mb-1.5 block font-medium text-fg">פרטים נוספים</label>
        <textarea
          id="cf-message"
          name="message"
          rows={4}
          disabled={busy}
          placeholder="סוג המבנה, עיר, מה צריך להתקין או לתקן"
          className={`${inputClass} resize-y`}
        />
      </div>

      {status === 'error' && (
        <p role="alert" className="rounded-xl border border-[#bf1a22]/40 bg-[#bf1a22]/10 p-3 text-fg">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn btn-primary w-full text-lg">
        {busy ? 'שולחים…' : 'שליחה וקבלת הצעת מחיר'}
      </button>
      <p className="text-sm text-muted">הפרטים משמשים רק לחזרה אליכם.</p>
    </form>
  );
}
