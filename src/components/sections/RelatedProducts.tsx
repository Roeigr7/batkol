"use client";

import Image from 'next/image';
import Link from 'next/link';
import { EXPERTISE_ICONS } from '@/lib/constants';

/** Internal links to neighbouring systems: helps visitors and search engines move between product pages. */
export function RelatedProducts({ currentSlug, isDark }: { currentSlug: string; isDark: boolean }) {
  const i = EXPERTISE_ICONS.findIndex((p) => p.slug === currentSlug);
  const n = EXPERTISE_ICONS.length;
  const related = [1, 2, 3].map((k) => EXPERTISE_ICONS[(i + k) % n]);

  return (
    <nav aria-labelledby="related-title" className="mt-14">
      <h2 id="related-title" className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>
        מערכות נוספות שאנחנו מתקינים
      </h2>
      <ul className="grid gap-4 sm:grid-cols-3">
        {related.map((p) => (
          <li key={p.slug}>
            <Link
              href={`/products/${p.slug}`}
              className={`group flex h-full flex-row overflow-hidden rounded-2xl border transition-shadow hover:shadow-lg sm:flex-col ${
                isDark ? 'bg-[#252525] border-white/10' : 'bg-white border-gray-100'
              }`}
            >
              <span className="relative block w-28 shrink-0 overflow-hidden sm:aspect-[16/9] sm:w-full">
                <Image
                  src={p.bg}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 33vw, 112px"
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </span>
              <span className="flex flex-1 flex-col p-4 sm:p-5">
                <span className={`text-lg font-bold ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>{p.title}</span>
                <span className={`mt-1 text-sm leading-relaxed line-clamp-2 ${isDark ? 'text-white/70' : 'text-[#555]'}`}>
                  {p.description}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
