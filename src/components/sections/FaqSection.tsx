"use client";

import { useTheme } from '@/context/ThemeContext';
import { HOME_FAQ } from '@/lib/faq';
import { FaqList } from './FaqList';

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
      className={`on-light relative py-20 sm:py-24 ${isDark ? 'bg-[#141414]' : 'bg-white'}`}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#d97e00]/25 to-transparent" aria-hidden />

      <div className="relative w-full max-w-4xl mx-auto px-6 sm:px-8">
        <div className="text-center mb-10 sm:mb-12">
          <span className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold mb-4 bg-gradient-to-r from-[#d97e00]/10 to-[#bf1a22]/10 text-accent-badge border border-[#d97e00]/20">
            שאלות נפוצות
          </span>
          <h2 id="faq-title" className={`text-3xl sm:text-4xl lg:text-5xl font-bold mt-3 mb-4 ${isDark ? 'text-white' : 'text-neutral-900'}`}>
            כל מה שרציתם לדעת
          </h2>
          <p className={`text-lg max-w-2xl mx-auto ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
            תשובות קצרות לשאלות שלקוחות שואלים אותנו לפני שמתחילים.
          </p>
        </div>

        <FaqList items={HOME_FAQ} isDark={isDark} />
      </div>
    </section>
  );
}
