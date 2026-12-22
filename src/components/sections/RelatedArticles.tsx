import Link from 'next/link';
import { ARTICLE_LINKS } from '@/lib/article-links';

/** Articles about the same system or category. Renders nothing when there are none. */
export function RelatedArticles({ product, isDark, exclude }: { product: string; isDark: boolean; exclude?: string }) {
  const items = ARTICLE_LINKS.filter((a) => (a.product === product || a.also?.includes(product)) && a.slug !== exclude);
  if (!items.length) return null;
  return (
    <nav aria-labelledby="articles-title" className="mt-14">
      <h2 id="articles-title" className={`text-2xl font-bold mb-6 ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>
        מאמרים בנושא
      </h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {items.map((a) => (
          <li key={a.slug}>
            <Link
              href={`/articles/${a.slug}`}
              className={`block h-full rounded-2xl border p-5 text-lg font-bold transition-shadow hover:shadow-lg ${
                isDark ? 'bg-[#252525] border-white/10 text-white' : 'bg-white border-gray-100 text-[#1a1a1a]'
              }`}
            >
              {a.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
