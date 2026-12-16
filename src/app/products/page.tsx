import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ActionBar } from '@/components/layout/ActionBar';
import { PageHero } from '@/components/sections/PageHero';
import { ServiceCard } from '@/components/sections/ServiceCard';
import { CtaBand } from '@/components/sections/CtaBand';
import { EXPERTISE_ICONS } from '@/lib/constants';

export default function ProductsPage() {
  return (
    <>
      <a href="#main-content" className="skip-to-content">דילוג לתוכן הראשי</a>
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <PageHero
          crumbs={[{ href: '/', label: 'דף הבית' }, { label: 'מערכות ומוצרים' }]}
          title="מערכות ומוצרים"
          lead="מערכות גילוי וכיבוי אש, כריזה והגברה, אזעקה, מצלמות, אינטרקום ובקרת כניסה. אנחנו מספקים את הציוד, מתקינים ומתחזקים, בבאר שבע ובכל הדרום."
        />
        <section aria-label="רשימת המערכות" className="tone-light bg-bg py-12 sm:py-16">
          <div className="container-site grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {EXPERTISE_ICONS.map((p, i) => (
              <ServiceCard key={p.slug} p={p} headingLevel="h2" priority={i === 0} />
            ))}
          </div>
        </section>
        <CtaBand
          title="לא בטוחים איזו מערכת מתאימה?"
          text="ספרו לנו על המבנה ונמליץ על הפתרון הנכון לפי התקן ולפי התקציב. הצעת מחיר ללא עלות."
        />
      </main>
      <Footer />
      <ActionBar />
    </>
  );
}
