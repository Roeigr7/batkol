import type { MetadataRoute } from 'next';
import { EXPERTISE_ICONS } from '@/lib/constants';
import { siteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteUrl, lastModified: now, changeFrequency: 'monthly', priority: 1, images: [`${siteUrl}/og-image.png`] },
    { url: `${siteUrl}/products`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    ...EXPERTISE_ICONS.map((p) => ({
      url: `${siteUrl}/products/${p.slug}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
      images: [`${siteUrl}${p.bg}`],
    })),
  ];
}
