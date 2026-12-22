"use client";

import Link from 'next/link';
import { ContentPage } from '@/components/layout/ContentPage';
import type { AmplificationCategory } from '@/lib/amplification-categories';
import { FaqList } from './FaqList';
import { RelatedArticles } from './RelatedArticles';
import { SectionCards } from './SectionCards';

interface Props {
  page: AmplificationCategory;
  brands: { brand: string; products: string[] }[];
  others: { slug: string; title: string }[];
}

export function CategoryView({ page, brands, others }: Props) {
  return (
    <ContentPage
      breadcrumb={[
        { label: 'דף הבית', href: '/' },
        { label: 'מוצרים', href: '/products' },
        { label: 'מערכות הגברה', href: '/products/amplification' },
      ]}
      title={page.title}
      subtitle={page.subtitle}
      bg="/slides/amplifiers.jpg"
    >
      {(isDark) => {
        const heading = `text-2xl font-bold ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`;
        return (
          <>
            <SectionCards sections={page.sections} isDark={isDark} />
            <section aria-labelledby="models-title" className="mt-14">
              <h2 id="models-title" className={`${heading} mb-6`}>הדגמים בקטלוג</h2>
              <div className="space-y-10">
                {brands.map((b) => (
                  <div key={b.brand}>
                    <h3 className={`mb-4 text-lg font-bold ${isDark ? 'text-[#f5b24a]' : 'text-[#a35f00]'}`}>{b.brand}</h3>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                      {b.products.map((name, i) => (
                        <li key={i} className={`rounded-xl border p-4 text-[15px] font-semibold leading-relaxed ${isDark ? 'bg-[#252525] border-white/10 text-white' : 'bg-white border-gray-100 text-[#1a1a1a]'}`}>
                          {name}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
            <section aria-labelledby="category-faq" className="mt-14">
              <h2 id="category-faq" className={`${heading} mb-6`}>שאלות נפוצות</h2>
              <FaqList items={page.faq} isDark={isDark} />
            </section>
            <RelatedArticles product={page.slug} isDark={isDark} />
            <nav aria-labelledby="others-title" className="mt-14">
              <h2 id="others-title" className={`${heading} mb-4`}>עוד בתחום ההגברה</h2>
              <ul className="flex flex-wrap gap-x-6 gap-y-3">
                {others.map((o) => (
                  <li key={o.slug}>
                    <Link href={`/products/amplification/${o.slug}`} className={`inline-block py-1 font-semibold underline underline-offset-4 ${isDark ? 'text-[#f5b24a]' : 'text-[#a35f00]'}`}>
                      {o.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </>
        );
      }}
    </ContentPage>
  );
}
