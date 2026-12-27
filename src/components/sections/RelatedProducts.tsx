"use client";

import Image from 'next/image';
import Link from 'next/link';
import { SERVICE_CARDS } from '@/lib/constants';

/** The systems customers most often combine with each service. */
const RELATED: Record<string, string[]> = {
  'fire-detection': ['integrated-pa', 'smoke-release', 'emergency-call'],
  'integrated-pa': ['fire-detection', 'smoke-release', 'pa-equipment'],
  'smoke-release': ['fire-detection', 'integrated-pa', 'intercom'],
  'pa-equipment': ['bell-clocks', 'integrated-pa', 'amplification'],
  'bell-clocks': ['pa-equipment', 'integrated-pa', 'security-cameras'],
  'emergency-call': ['intercom', 'fire-detection', 'pa-equipment'],
  amplification: ['pa-equipment', 'bell-clocks', 'integrated-pa'],
  'security-cameras': ['burglar-alarm', 'intercom', 'fire-detection'],
  'burglar-alarm': ['security-cameras', 'intercom', 'fire-detection'],
  intercom: ['security-cameras', 'burglar-alarm', 'emergency-call'],
};

/** Internal links to neighbouring systems: helps visitors and search engines move between product pages. */
export function RelatedProducts({ currentSlug, isDark }: { currentSlug: string; isDark: boolean }) {
  const related = RELATED[currentSlug].map((slug) => SERVICE_CARDS.find((p) => p.slug === slug)!);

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
                <span className={`mt-1 text-sm leading-relaxed line-clamp-2 sm:line-clamp-none ${isDark ? 'text-white/70' : 'text-[#555]'}`}>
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
