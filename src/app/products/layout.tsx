import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'מוצרים ומערכות: אבטחה, גילוי אש, כריזה ואינטרקום',
  description:
    'כל המערכות של בת-קול במקום אחד: מצלמות אבטחה, גילוי פריצה, גילוי וכיבוי אש, שחרור עשן, כריזה והגברה, אינטרקום, קריאת מצוקה ושעוני צלצולים. התקנה ושירות בבאר שבע והדרום.',
  alternates: { canonical: '/products' },
  openGraph: {
    url: '/products',
    title: 'מוצרים ומערכות | בת-קול',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
};

export default function ProductsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
