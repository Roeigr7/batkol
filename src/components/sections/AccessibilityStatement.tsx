"use client";

import type { ReactNode } from 'react';
import { ContentPage } from '@/components/layout/ContentPage';
import { COMPANY } from '@/lib/constants';

const DONE = [
  'אפשר להגיע לכל קישור, כפתור ושדה עם המקלדת, ומסגרת ברורה מראה איפה נמצאים.',
  'בתחילת כל עמוד יש קישור "דלג לתוכן".',
  'הקרוסלות נעצרות כשעומדים עליהן, ויש כפתור שעוצר את כל התנועה באתר וזוכר את הבחירה.',
  'מי שביקש במכשיר שלו להפחית תנועה רואה אתר ללא תנועה אוטומטית.',
  'צבעי הטקסט והכפתורים הותאמו לניגודיות של 4.5:1 לפחות, ו-3:1 בטקסט גדול.',
  'העמודים בנויים מכותרות, רשימות ואזורים מסומנים, ולתמונות יש תיאור לקוראי מסך.',
  'בטופס יצירת הקשר יש כותרת לכל שדה, והודעות שגיאה כתובות ליד השדה.',
  'אפשר להגדיל את התצוגה עד 400% בלי גלילה לצדדים.',
];

const LIMITS = [
  'וואטסאפ, וייז וגוגל הם שירותים חיצוניים, והנגישות שלהם לא בשליטתנו. במקומם אפשר להתקשר אלינו או לכתוב בדוא״ל.',
  'האתר נבדק בכלי בדיקה אוטומטי ובבדיקה ידנית של מקלדת, ניגודיות והגדלה. הוא עדיין לא נבדק עם קורא מסך על ידי משתמש.',
];

/** A fact only the business can give. The page must not go live while one of these is left. */
const Todo = ({ children }: { children: ReactNode }) => (
  <strong className="bg-yellow-200 px-1 text-black">[להשלים: {children}]</strong>
);

export function AccessibilityStatement() {
  return (
    <ContentPage
      breadcrumb={[{ label: 'דף הבית', href: '/' }]}
      title="הצהרת נגישות"
      subtitle="מה עשינו כדי שכולם יוכלו להשתמש באתר, ואיך פונים אלינו אם משהו לא עובד"
      bg="/slides/loudspeakers.jpg"
      cta={false}
    >
      {(isDark) => {
        const link = `font-semibold underline underline-offset-4 ${isDark ? 'text-[#f5b24a]' : 'text-[#8a4f00]'}`;
        const phone = <a href={`tel:${COMPANY.phoneInternational}`} className={link}><bdi dir="ltr">{COMPANY.phone}</bdi></a>;
        const email = <a href={`mailto:${COMPANY.email}`} className={link}><bdi dir="ltr">{COMPANY.email}</bdi></a>;
        const list = 'list-disc space-y-1.5 ps-6 marker:text-[#d97e00]';
        const sections: { title: string; body: ReactNode }[] = [
          {
            title: 'המחויבות שלנו',
            body: (
              <p>
                {COMPANY.fullName} רוצה לתת שירות שווה לכל אדם, גם באתר. התאמנו את האתר לדרישות התקן הישראלי ת״י 5568 ברמה AA,
                ובדקנו אותו מול ההנחיות הבינלאומיות <bdi lang="en" dir="ltr">WCAG 2.1</bdi> באותה רמה.
              </p>
            ),
          },
          { title: 'מה הונגש באתר', body: <ul className={list}>{DONE.map((t) => <li key={t}>{t}</li>)}</ul> },
          { title: 'מה עדיין לא נגיש או לא נבדק', body: <ul className={list}>{LIMITS.map((t) => <li key={t}>{t}</li>)}</ul> },
          {
            title: 'נגישות המקום',
            body: (
              <ul className={list}>
                <li>כתובת: {COMPANY.address.full}. שעות פעילות: {COMPANY.hours.days}, <bdi dir="ltr" className="whitespace-nowrap">{COMPANY.hours.time}</bdi>.</li>
                <li>כניסה: <Todo>מדרגות או רמפה בכניסה, והאם אפשר לקבל עזרה בדלת</Todo></li>
                <li>חניה: <Todo>חניית נכים ליד העסק</Todo></li>
                <li>שירותים: <Todo>שירותי נכים במקום</Todo></li>
              </ul>
            ),
          },
          {
            title: 'דרכים נוספות לקבל שירות',
            body: (
              <ul className={list}>
                <li>טלפון: {phone}</li>
                <li>וואטסאפ: <a href={COMPANY.whatsapp} target="_blank" rel="noopener" className={link}><bdi dir="ltr">052-3920423</bdi></a></li>
                <li>דוא״ל: {email}</li>
              </ul>
            ),
          },
          {
            title: 'פנייה בנושא נגישות',
            body: (
              <>
                <p>נתקלתם בבעיה באתר או במקום? ספרו לנו באיזה עמוד זה קרה ומה ניסיתם לעשות, ונטפל בזה.</p>
                <ul className={`${list} mt-4`}>
                  <li>אחראי או אחראית נגישות: <Todo>שם מלא</Todo></li>
                  <li>טלפון: {phone}</li>
                  <li>דוא״ל: {email}</li>
                </ul>
              </>
            ),
          },
          { title: 'עדכון אחרון', body: <p>ההצהרה עודכנה ב-27 בדצמבר 2026.</p> },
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
