"use client";

import Link from 'next/link';
import { ContentPage } from '@/components/layout/ContentPage';
import { RichText } from '@/components/ui/RichText';
import type { Article } from '@/lib/articles';
import { FaqList } from './FaqList';
import { RelatedArticles } from './RelatedArticles';
import { SectionCards } from './SectionCards';

interface Props {
  article: Article;
  bg: string;
  service: { title: string; href: string };
}

export function ArticleView({ article: a, bg, service }: Props) {
  const date = new Date(a.published).toLocaleDateString('he-IL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return (
    <ContentPage
      breadcrumb={[{ label: 'דף הבית', href: '/' }, { label: 'מאמרים', href: '/articles' }]}
      title={a.title}
      subtitle={`מאת צוות בת-קול, ${date}`}
      bg={bg}
    >
      {(isDark) => {
        const heading = `text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`;
        const link = isDark ? 'text-[#f5b24a]' : 'text-[#a35f00]';
        return (
          <>
            <article>
              <div className={`rounded-2xl p-6 sm:p-8 mb-8 shadow-sm border-2 border-[#d97e00] ${isDark ? 'bg-[#252525]' : 'bg-white'}`}>
                <h2 className={`text-lg font-bold mb-2 ${link}`}>בקצרה</h2>
                <RichText text={a.answer} className={isDark ? 'text-white/90' : 'text-[#1a1a1a]'} />
              </div>
              <SectionCards sections={a.sections} isDark={isDark} />
              <section aria-labelledby="article-faq" className="mt-14">
                <h2 id="article-faq" className={heading}>שאלות נפוצות</h2>
                <FaqList items={a.faq} isDark={isDark} />
              </section>
              {a.sources && (
                <section aria-labelledby="article-sources" className="mt-14">
                  <h2 id="article-sources" className={heading}>מקורות</h2>
                  <ul className={`space-y-2 ps-6 list-disc marker:text-[#d97e00] ${isDark ? 'text-white/80' : 'text-[#333]'}`}>
                    {a.sources.map((s) => (
                      <li key={s.url}>
                        <a href={s.url} target="_blank" rel="noopener" className={`underline underline-offset-4 ${link}`}>{s.text}</a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </article>
            <p className={`mt-10 text-lg ${isDark ? 'text-white/80' : 'text-[#333]'}`}>
              לעמוד השירות: <Link href={service.href} className={`font-semibold underline underline-offset-4 ${link}`}>{service.title}</Link>
            </p>
            <RelatedArticles product={a.product} exclude={a.slug} isDark={isDark} />
          </>
        );
      }}
    </ContentPage>
  );
}
