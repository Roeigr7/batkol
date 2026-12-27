import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { AccessibilityStatement } from '@/components/sections/AccessibilityStatement';
import { breadcrumbSchema, pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'הצהרת נגישות',
  description: 'הצהרת הנגישות של בת-קול: מה הונגש באתר, מה עדיין לא נגיש, נגישות המקום בבאר שבע ודרכים לקבל שירות או לדווח על בעיה.',
  path: '/accessibility',
  image: '/og-image.png',
});

export default function AccessibilityPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: 'הצהרת נגישות', path: '/accessibility' }])} />
      <AccessibilityStatement />
    </>
  );
}
