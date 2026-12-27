"use client";

import Link from 'next/link';
import { ContentPage } from '@/components/layout/ContentPage';

export function NotFoundView() {
  return (
    <ContentPage breadcrumb={[{ label: 'דף הבית', href: '/' }]} title="העמוד לא נמצא" subtitle="ייתכן שהקישור ישן או שהכתובת הוקלדה לא נכון" bg="/slides/loudspeakers.jpg">
      {(isDark) => (
        <p className={`text-lg ${isDark ? 'text-white/80' : 'text-[#333]'}`}>
          אפשר לחזור <Link href="/" className={`font-semibold underline underline-offset-4 ${isDark ? 'text-[#f5b24a]' : 'text-[#8a4f00]'}`}>לדף הבית</Link> או לעבור <Link href="/products" className={`font-semibold underline underline-offset-4 ${isDark ? 'text-[#f5b24a]' : 'text-[#8a4f00]'}`}>לכל המוצרים</Link>.
        </p>
      )}
    </ContentPage>
  );
}
