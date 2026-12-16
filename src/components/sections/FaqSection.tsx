"use client";

import { useTheme } from '@/context/ThemeContext';
import { HOME_FAQ } from '@/lib/faq';

const faqLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOME_FAQ.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

export function FaqSection() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className={`relative py-20 sm:py-24 ${isDark ? 'bg-[#141414]' : 'bg-white'}`}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#d97e00]/25 to-transparent" aria-hidden />

      <div className="relative w-full max-w-4xl mx-auto px-6 sm:px-8">
        <div className="text-center mb-10 sm:mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4 bg-gradient-to-r from-[#d97e00]/10 to-[#bf1a22]/10 text-[#d97e00] border border-[#d97e00]/20">
            שאלות נפוצות
          </span>
          <h2 id="faq-title" className={`text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            כל מה שרציתם לדעת
          </h2>
          <p className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
            תשובות קצרות לשאלות שלקוחות שואלים אותנו לפני שמתחילים.
          </p>
        </div>

        <div className="space-y-3">
          {HOME_FAQ.map((f) => (
            <details
              key={f.q}
              className={`group rounded-2xl border transition-colors ${
                isDark
                  ? 'bg-[#1f1f1f] border-white/10 open:border-[#d97e00]/40'
                  : 'bg-[#fafafa] border-neutral-200 open:border-[#d97e00]/40 open:bg-white'
              }`}
            >
              <summary
                className={`flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden ${
                  isDark ? 'text-white' : 'text-neutral-900'
                }`}
              >
                {f.q}
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d97e00] to-[#bf1a22] text-white transition-transform duration-200 group-open:rotate-45"
                  aria-hidden
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                  </svg>
                </span>
              </summary>
              <p className={`px-6 pb-6 text-base leading-relaxed ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
