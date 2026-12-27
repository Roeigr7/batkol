import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { PrivacyPolicy } from '@/components/sections/PrivacyPolicy';
import { breadcrumbSchema, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'מדיניות פרטיות',
  description: 'מדיניות הפרטיות של בת-קול: אילו פרטים נאספים בטופס יצירת הקשר, למה הם משמשים, מי מקבל אותם ואיך מבקשים לעיין בהם, לתקן או למחוק.',
  path: '/privacy',
  image: '/og-image.png',
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'מדיניות פרטיות', path: '/privacy' }])} />
      <PrivacyPolicy />
    </>
  );
}
