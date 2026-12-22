"use client";

import Image from 'next/image';
import Link from 'next/link';
import { ContentPage } from '@/components/layout/ContentPage';

interface Props {
  items: { slug: string; title: string; description: string; image: string }[];
  mentions: { name: string; text: string; url: string }[];
}

export function ArticlesIndex({ items, mentions }: Props) {
  return (
    <ContentPage
      breadcrumb={[{ label: 'דף הבית', href: '/' }]}
      title="מאמרים ומדריכים על מערכות מתח נמוך"
      subtitle="גילוי אש, כריזה, הגברה, אזעקה, מצלמות ואינטרקום: תשובות לשאלות שלקוחות שואלים אותנו"
      bg="/slides/loudspeakers.jpg"
    >
      {(isDark) => (
        <>
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((a) => (
              <li key={a.slug}>
                <Link
                  href={`/articles/${a.slug}`}
                  className={`group flex h-full flex-col overflow-hidden rounded-2xl border transition-shadow hover:shadow-lg ${isDark ? 'bg-[#252525] border-white/10' : 'bg-white border-gray-100'}`}
                >
                  <span className="relative block aspect-[16/9] w-full overflow-hidden">
                    <Image src={a.image} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                  </span>
                  <span className="flex flex-1 flex-col p-5">
                    <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>{a.title}</h2>
                    <span className={`mt-2 leading-relaxed line-clamp-3 ${isDark ? 'text-white/70' : 'text-[#555]'}`}>{a.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <section aria-labelledby="mentions-title" className="mt-14">
            <h2 id="mentions-title" className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>בת-קול באתרים של ספקים</h2>
            <ul className={`space-y-2 text-lg ${isDark ? 'text-white/80' : 'text-[#333]'}`}>
              {mentions.map((m) => (
                <li key={m.url}>
                  <a href={m.url} target="_blank" rel="noopener" className={`font-semibold underline underline-offset-4 ${isDark ? 'text-[#f5b24a]' : 'text-[#a35f00]'}`}>{m.name}</a>: {m.text}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </ContentPage>
  );
}
