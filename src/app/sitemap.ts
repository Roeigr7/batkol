import type { MetadataRoute } from 'next';
import { SERVICE_CARDS } from '@/lib/constants';
import { siteUrl } from '@/lib/seo';
import { ARTICLES } from '@/lib/articles';
import { AMPLIFICATION_CATEGORIES } from '@/lib/amplification-categories';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteUrl, lastModified: now, changeFrequency: 'monthly', priority: 1, images: [`${siteUrl}/og-image.png`] },
    { url: `${siteUrl}/products`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    ...SERVICE_CARDS.map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      images: [`${siteUrl}${p.bg}`],
    })),
    ...AMPLIFICATION_CATEGORIES.map((c) => ({
      url: `${siteUrl}/products/amplification/${c.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
    { url: `${siteUrl}/articles`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${siteUrl}/accessibility`, lastModified: '2026-12-27', changeFrequency: 'yearly', priority: 0.3 },
    { url: `${siteUrl}/privacy`, lastModified: '2026-12-27', changeFrequency: 'yearly', priority: 0.3 },
    ...ARTICLES.map((a) => ({
      url: `${siteUrl}/articles/${a.slug}`,
      lastModified: a.published,
      changeFrequency: 'yearly' as const,
      priority: 0.6,
    })),
  ];
}
