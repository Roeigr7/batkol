import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { ArticlesIndex } from '@/components/sections/ArticlesIndex';
import { ARTICLES, MENTIONS } from '@/lib/articles';
import { EXPERTISE_ICONS } from '@/lib/constants';
import { breadcrumbSchema, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'מאמרים ומדריכים: גילוי אש, כריזה, הגברה ומתח נמוך',
  description: 'מדריכים של בת-קול על מערכות מתח נמוך: גילוי אש ותקן 1220, כריזה, הגברה, אזעקה, מצלמות, אינטרקום ושעוני צלצולים. כתוב בשפה פשוטה.',
  path: '/articles',
  image: '/og-image.png',
});

export default function ArticlesPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'מאמרים', path: '/articles' }])} />
      <ArticlesIndex
        items={ARTICLES.map(({ slug, title, description, product }) => ({
          slug,
          title,
          description,
          image: EXPERTISE_ICONS.find((p) => p.slug === product)!.bg,
        }))}
        mentions={MENTIONS}
      />
    </>
  );
}
