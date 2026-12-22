import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'מוצרים ומערכות: אבטחה, גילוי אש, כריזה ואינטרקום',
  description:
    'כל המערכות של בת-קול במקום אחד: מצלמות, אזעקה, גילוי אש, שחרור עשן, כריזה, הגברה, אינטרקום, קריאת אחות ושעוני צלצולים. התקנה ושירות בבאר שבע והדרום.',
  path: '/products',
  image: '/og-image.png',
});

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
