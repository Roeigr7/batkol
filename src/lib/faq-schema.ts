import type { FaqItem } from '@/components/sections/FaqList';

const siteUrl = 'https://www.batkol.co.il';

/** FAQPage JSON-LD. Kept apart from seo.ts so client pages do not load all the service texts. */
export const faqPage = (path: string, faq: readonly FaqItem[]) => ({
  '@type': 'FAQPage',
  '@id': `${siteUrl}${path}#faq`,
  mainEntity: faq.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
});

export const faqSchema = (path: string, faq: readonly FaqItem[]) => ({ '@context': 'https://schema.org', ...faqPage(path, faq) });
