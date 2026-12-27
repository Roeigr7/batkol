"use client";

import type { ReactNode } from 'react';
import { ContentPage } from '@/components/layout/ContentPage';
import { COMPANY } from '@/lib/constants';

export function PrivacyPolicy() {
  return (
    <ContentPage
      breadcrumb={[{ label: 'דף הבית', href: '/' }]}
      title="מדיניות פרטיות"
      subtitle="אילו פרטים אנחנו מקבלים דרך האתר, למה הם משמשים ואיך פונים אלינו לגביהם"
      bg="/slides/loudspeakers.jpg"
      cta={false}
    >
      {(isDark) => {
        const link = `font-semibold underline underline-offset-4 ${isDark ? 'text-[#f5b24a]' : 'text-[#8a4f00]'}`;
        const list = 'list-disc space-y-1.5 ps-6 marker:text-[#d97e00]';
        const sections: { title: string; body: ReactNode }[] = [
          {
            title: 'מי אחראי למידע',
            body: <p>{COMPANY.fullName}, {COMPANY.address.full}.</p>,
          },
          {
            title: 'אילו פרטים נאספים',
            body: (
              <ul className={list}>
                <li>מה שכותבים בטופס יצירת הקשר: שם, טלפון, הודעה, ודוא״ל אם בחרתם למסור אותו.</li>
                <li>העמוד באתר שממנו נשלח הטופס.</li>
                <li>כתובת ה-<bdi lang="en" dir="ltr">IP</bdi>, שמגיעה לשרת בכל גלישה. בטופס היא משמשת גם להגנה מפני שליחות חוזרות.</li>
              </ul>
            ),
          },
          {
            title: 'למה הפרטים משמשים',
            body: (
              <p>
                רק כדי לחזור אליכם ולטפל בפנייה. אין חובה חוקית למסור את הפרטים, אבל בלי שם, טלפון והודעה אי אפשר לשלוח את הטופס.
                אפשר גם להתקשר אלינו במקום.
              </p>
            ),
          },
          {
            title: 'מי מקבל את הפרטים',
            body: (
              <>
                <p>איננו מוכרים את הפרטים. הם עוברים דרך ספקים שמפעילים עבורנו את האתר ואת רשימת הפניות, והשרתים שלהם יכולים להיות מחוץ לישראל:</p>
                <ul className={`${list} mt-4`}>
                  <li><bdi lang="en" dir="ltr">Vercel</bdi>: אחסון האתר וקבלת הטופס.</li>
                  <li><bdi lang="en" dir="ltr">Google</bdi>: הגיליון שבו נשמרות הפניות.</li>
                  <li><bdi lang="en" dir="ltr">Web3Forms</bdi>: שליחת הפנייה בדוא״ל, רק אם השמירה הרגילה נכשלה.</li>
                </ul>
                <p className="mt-4">קישורים לאתרים ולשירותים אחרים, כמו וואטסאפ ווייז, יוצאים מהאתר שלנו, ושם חלה מדיניות הפרטיות שלהם.</p>
              </>
            ),
          },
          {
            title: 'מה נשמר בדפדפן',
            body: <p>האתר שומר בדפדפן שלכם רק את בחירת ערכת הצבעים ואת עצירת התנועה. אין באתר כלי פרסום או מעקב.</p>,
          },
          {
            title: 'הזכויות שלכם',
            body: (
              <>
                <p>אפשר לבקש לעיין בפרטים ששמורים עליכם, לתקן אותם או למחוק אותם. פונים אלינו:</p>
                <ul className={`${list} mt-4`}>
                  <li>טלפון: <a href={`tel:${COMPANY.phoneInternational}`} className={link}><bdi dir="ltr">{COMPANY.phone}</bdi></a></li>
                  <li>דוא״ל: <a href={`mailto:${COMPANY.email}`} className={link}><bdi dir="ltr">{COMPANY.email}</bdi></a></li>
                </ul>
              </>
            ),
          },
          { title: 'עדכון אחרון', body: <p>המדיניות עודכנה ב-27 בדצמבר 2026.</p> },
        ];
        return (
          <div className="space-y-8">
            {sections.map((s) => (
              <section key={s.title} className={`rounded-2xl p-6 sm:p-8 shadow-sm border text-lg leading-relaxed ${isDark ? 'bg-[#252525] border-white/10 text-white/80' : 'bg-white border-gray-100 text-[#333]'}`}>
                <h2 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>{s.title}</h2>
                {s.body}
              </section>
            ))}
          </div>
        );
      }}
    </ContentPage>
  );
}
