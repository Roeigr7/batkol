import Image from 'next/image';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ActionBar } from '@/components/layout/ActionBar';
import { Carousel } from '@/components/ui/Carousel';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ContactForm } from '@/components/sections/ContactForm';
import { ServiceCard } from '@/components/sections/ServiceCard';
import {
  PhoneIcon, WhatsAppIcon, MailIcon, PinIcon, ClockIcon, CheckIcon, ShieldIcon, WrenchIcon,
  ClipboardIcon, RulerIcon, StarIcon, GoogleGIcon, ArrowLeftIcon, WazeIcon, GoogleMapsIcon, PlusIcon,
} from '@/components/ui/Icons';
import { COMPANY, CUSTOMERS, EXPERTISE_ICONS, REVIEWS } from '@/lib/constants';
import { HOME_FAQ } from '@/lib/faq';
import { faqSchema } from '@/lib/seo';

function Stars({ value, className = 'h-4 w-4' }: { value: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5 text-[var(--star)]" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className={i <= Math.round(value) ? '' : 'opacity-30'}>
          <StarIcon className={className} />
        </span>
      ))}
    </span>
  );
}

const STEPS = [
  { icon: PhoneIcon, title: 'שיחה ראשונה', text: 'מספרים לנו מה צריך: מבנה חדש, הרחבה, תקלה או בדיקה שנתית.' },
  { icon: RulerIcon, title: 'סקר ותכנון', text: 'טכנאי מגיע לשטח, בודק את המבנה ואת דרישות התקן, ומתכנן מערכת שמתאימה בדיוק.' },
  { icon: WrenchIcon, title: 'התקנה והפעלה', text: 'ההתקנה נעשית על ידי הצוות שלנו, כולל חיווט, תכנות, הדרכה ובדיקת תקינות.' },
  { icon: ClipboardIcon, title: 'אישור ותחזוקה', text: 'מסירת אישור תקינות, אחריות מלאה ותחזוקה שנתית שמשאירה את המערכת מוכנה לביקורת.' },
] as const;

const WHY = [
  { title: 'מוסמכי מכון התקנים', text: 'בדיקה ותחזוקה של מערכות גילוי וכיבוי אש, כריזה משולבת ושחרור עשן.' },
  { title: 'מאז 1982 בדרום', text: 'יותר מ-40 שנה של עבודה עם עיריות, מפעלים, מוסדות חינוך ולקוחות פרטיים.' },
  { title: 'כתובת אחת לכל המערכות', text: 'גילוי אש, כריזה, הגברה, אזעקה, מצלמות ואינטרקום. ספק אחד, אחריות אחת.' },
  { title: 'שירות ותחזוקה שוטפים', text: 'חוזי תחזוקה שנתיים ואחריות מלאה על כל עבודה שאנחנו מבצעים.' },
] as const;

export default function Home() {
  return (
    <>
      <a href="#main-content" className="skip-to-content">דילוג לתוכן הראשי</a>
      <Header />

      <main id="main-content" tabIndex={-1} className="outline-none">
        {/* ---------- Hero ---------- */}
        <section id="home" aria-labelledby="hero-title" className="tone-dark relative overflow-hidden bg-bg pt-[var(--header-h)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(60rem 30rem at 85% 0%, rgba(217,126,0,0.16), transparent 60%), radial-gradient(40rem 30rem at 0% 100%, rgba(191,26,34,0.14), transparent 60%)',
            }}
          />
          <div className="container-site relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
            <div>
              <p className="eyebrow">באר שבע והדרום · מאז {COMPANY.foundedYear}</p>
              <h1 id="hero-title" className="mt-4 text-[2.15rem] font-extrabold leading-[1.15] text-fg sm:text-5xl lg:text-6xl">
                מערכות גילוי אש, כריזה ואבטחה
                <span className="block bg-clip-text text-transparent" style={{ backgroundImage: 'linear-gradient(90deg,#f7a23a,#ef6a2c 55%,#e2343c)' }}>
                  בבאר שבע והדרום
                </span>
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted sm:text-xl">
                {COMPANY.fullName} מתכננת, מתקינה ומתחזקת מערכות גילוי וכיבוי אש, כריזת חירום, הגברה, אזעקה,
                אינטרקום ובקרת כניסה. מוסמכי מכון התקנים, יותר מ-40 שנות ניסיון.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <a href="#contact" className="btn btn-primary text-lg">
                  קבלו הצעת מחיר
                  <ArrowLeftIcon className="h-5 w-5" />
                </a>
                <a href={COMPANY.phoneHref} className="btn btn-ghost text-lg">
                  <PhoneIcon className="h-5 w-5 text-accent" />
                  <span dir="ltr">{COMPANY.phone}</span>
                </a>
              </div>

              <ul className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-muted">
                <li>
                  <a href="#reviews" className="flex items-center gap-2 rounded-lg hover:text-fg">
                    <GoogleGIcon className="h-5 w-5" />
                    <span className="font-bold text-fg">{COMPANY.rating.value}</span>
                    <Stars value={COMPANY.rating.value} />
                    <span>{COMPANY.rating.count} ביקורות בגוגל</span>
                  </a>
                </li>
                <li className="flex items-center gap-2">
                  <ShieldIcon className="h-5 w-5 text-accent" />
                  מוסמכי מכון התקנים
                </li>
              </ul>
            </div>

            {/* Visual: shows from lg up only, so phones get the text and buttons first */}
            <div className="relative hidden lg:block" aria-hidden="true">
              <div className="grid grid-cols-2 gap-4">
                <div className="relative mt-10 aspect-[3/4] overflow-hidden rounded-3xl border border-line">
                  <Image src="/slides/fire-extinguisher.jpg" alt="" fill sizes="(min-width:1280px) 280px, 22vw" className="object-cover" />
                </div>
                <div className="relative aspect-[3/4] overflow-hidden rounded-3xl border border-line">
                  <Image src="/slides/loudspeakers.jpg" alt="" fill sizes="(min-width:1280px) 280px, 22vw" className="object-cover" />
                </div>
              </div>
              <div className="card absolute -bottom-6 right-6 flex items-center gap-4 p-4 shadow-2xl">
                <span className="text-4xl font-extrabold text-accent">40+</span>
                <span className="leading-tight text-fg">שנות ניסיון<br /><span className="text-muted">ב-1,000+ פרויקטים</span></span>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- Customers ---------- */}
        <section aria-labelledby="customers-title" className="tone-light border-b border-line bg-surface py-10">
          <div className="container-site">
            <h2 id="customers-title" className="text-center font-bold text-muted">
              עיריות, מוסדות ומפעלים בדרום שעובדים איתנו
            </h2>
          </div>
          <div className="marquee mt-6">
            <ul className="marquee-track">
              {[...CUSTOMERS, ...CUSTOMERS].map((c, i) => (
                <li
                  key={`${c.src}-${i}`}
                  data-dup={i >= CUSTOMERS.length ? '' : undefined}
                  aria-hidden={i >= CUSTOMERS.length ? true : undefined}
                  className="flex h-20 w-40 shrink-0 items-center justify-center rounded-2xl border border-[#e6e0d7] bg-white px-4"
                >
                  <Image src={c.src} alt={i >= CUSTOMERS.length ? '' : c.alt} width={128} height={56} className="h-12 w-auto max-w-full object-contain" />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------- Services ---------- */}
        <section id="services" aria-labelledby="services-title" className="tone-light bg-bg py-16 sm:py-24">
          <div className="container-site">
            <SectionHeading
              id="services-title"
              eyebrow="המערכות שלנו"
              title="מה אנחנו מתקינים ומתחזקים"
              lead="כל מערכות המתח הנמוך של המבנה אצל ספק אחד: תכנון לפי התקן, התקנה, תחזוקה שנתית ושירות."
            />
          </div>
          <div className="mt-10">
            <Carousel
              label="המערכות שלנו"
              arrowsClassName="md:flex lg:hidden"
              className="lg:mx-auto lg:max-w-[80rem] lg:grid-flow-row lg:grid-cols-5 lg:overflow-visible"
            >
              {EXPERTISE_ICONS.map((p) => (
                <ServiceCard
                  key={p.slug}
                  p={p}
                  className="w-[82vw] max-w-[24rem] sm:w-[44vw] lg:w-auto"
                  sizes="(min-width:1024px) 240px, (min-width:640px) 44vw, 82vw"
                />
              ))}
            </Carousel>
          </div>
        </section>

        {/* ---------- Why + process ---------- */}
        <section aria-labelledby="process-title" className="tone-dark bg-bg py-16 sm:py-24">
          <div className="container-site">
            <SectionHeading
              id="process-title"
              eyebrow="איך עובדים איתנו"
              title="מהשיחה הראשונה ועד אישור התקינות"
              lead="תהליך מסודר אחד לכל פרויקט, ממבנה פרטי ועד מפעל או בית ספר."
            />
            <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s.title} className="card relative p-6">
                  <span className="absolute left-5 top-5 text-5xl font-extrabold text-fg/10" aria-hidden="true">{i + 1}</span>
                  <span className="icon-tile h-12 w-12"><s.icon className="h-6 w-6" /></span>
                  <h3 className="mt-5 text-xl font-bold text-fg">
                    <span className="sr-only">שלב {i + 1}: </span>
                    {s.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted">{s.text}</p>
                </li>
              ))}
            </ol>

            <div className="mt-14 grid gap-x-10 gap-y-6 md:grid-cols-2">
              {WHY.map((w) => (
                <div key={w.title} className="flex gap-4">
                  <span className="mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d97e00]/15 text-accent">
                    <CheckIcon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-fg">{w.title}</h3>
                    <p className="mt-1 text-muted">{w.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Reviews ---------- */}
        <section id="reviews" aria-labelledby="reviews-title" className="tone-light bg-elev py-16 sm:py-24">
          <div className="container-site flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <SectionHeading id="reviews-title" eyebrow="ביקורות בגוגל" title="מה הלקוחות כותבים עלינו" />
            <div className="card flex items-center gap-4 p-5">
              <GoogleGIcon className="h-10 w-10" />
              <div>
                <p className="flex items-center gap-2">
                  <span className="text-3xl font-extrabold text-fg">{COMPANY.rating.value}</span>
                  <Stars value={COMPANY.rating.value} className="h-5 w-5" />
                </p>
                <p className="text-muted">{COMPANY.rating.count} ביקורות בפרופיל העסק בגוגל</p>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <Carousel label="ביקורות לקוחות מגוגל">
              {REVIEWS.map((r) => (
                <figure key={r.author} className="card relative flex w-[82vw] max-w-[22rem] flex-col p-6 sm:w-[44vw] lg:w-[23rem]">
                  <div className="flex items-center justify-between">
                    <Stars value={r.rating} className="h-5 w-5" />
                    <GoogleGIcon className="h-5 w-5" />
                  </div>
                  <span className="sr-only">דירוג {r.rating} מתוך 5</span>
                  <blockquote className="mt-4 flex-1 text-xl font-medium leading-relaxed text-fg">
                    <p>״{r.text}״</p>
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3 border-t border-line pt-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#d97e00]/15 font-bold text-accent" aria-hidden="true">
                      {r.author.charAt(0)}
                    </span>
                    <span>
                      <span className="block font-bold text-fg">{r.author}</span>
                      <span className="text-sm text-muted">ביקורת בגוגל · {r.when}</span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </Carousel>
          </div>
          <div className="container-site mt-6">
            <a href={COMPANY.mapsLink} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-bold text-accent underline-offset-4 hover:underline">
              לכל הביקורות ולכתיבת ביקורת בגוגל
              <ArrowLeftIcon className="h-4 w-4" />
            </a>
          </div>
        </section>

        {/* ---------- About ---------- */}
        <section id="about" aria-labelledby="about-title" className="tone-light bg-bg py-16 sm:py-24">
          <div className="container-site grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
            <div>
              <SectionHeading id="about-title" eyebrow="אודות" title={`${COMPANY.fullName}`} />
              <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
                <p>
                  בת-קול הוקמה בבאר שבע בשנת {COMPANY.foundedYear}, ומאז היא מתכננת, מתקינה ומתחזקת מערכות מתח נמוך
                  בכל אזור הדרום. אנחנו עובדים עם עיריות, מוסדות חינוך, מפעלי תעשייה, בתי כנסת ואולמות אירועים,
                  וגם עם עסקים קטנים ולקוחות פרטיים.
                </p>
                <p>
                  החברה מוסמכת על ידי מכון התקנים הישראלי לבדיקות ותחזוקה של מערכות גילוי וכיבוי אש, מערכות כריזה
                  משולבות ומערכות שחרור עשן. לכן אנחנו יכולים גם להתקין את המערכת וגם ללוות אתכם בבדיקות התקופתיות
                  ובאישור התקינות מול רשות הכבאות.
                </p>
                <p>
                  מעבר להתקנה, אנחנו מספקים ומשווקים ציוד כריזה, הגברה ואבטחה מהמותגים המובילים, ונותנים אחריות מלאה
                  ותחזוקה שנתית לכל מערכת.
                </p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4">
              {[
                { k: String(COMPANY.foundedYear), v: 'שנת הקמה' },
                { k: '1,000+', v: 'פרויקטים בדרום' },
                { k: '10', v: 'סוגי מערכות' },
                { k: `${COMPANY.rating.value}★`, v: 'דירוג בגוגל' },
              ].map((s) => (
                <div key={s.v} className="card p-5">
                  <dt className="text-muted">{s.v}</dt>
                  <dd className="mt-1 text-3xl font-extrabold text-fg">{s.k}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" aria-labelledby="faq-title" className="tone-light bg-elev py-16 sm:py-24">
          <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionHeading
                id="faq-title"
                eyebrow="שאלות נפוצות"
                title="תשובות לפני שמרימים טלפון"
                lead="לא מצאתם תשובה? התקשרו או כתבו לנו בוואטסאפ, נשמח לעזור."
              />
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={COMPANY.phoneHref} className="btn btn-primary"><PhoneIcon className="h-5 w-5" /> חייגו</a>
                <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><WhatsAppIcon className="h-5 w-5" /> וואטסאפ</a>
              </div>
            </div>
            <div className="space-y-3">
              {HOME_FAQ.map((f, i) => (
                <details key={f.q} className="faq-item card group" open={i === 0}>
                  <summary className="flex min-h-14 items-center justify-between gap-4 p-5 text-lg font-bold text-fg">
                    <h3>{f.q}</h3>
                    <span className="faq-icon inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d97e00]/15 text-accent transition-transform">
                      <PlusIcon className="h-5 w-5" />
                    </span>
                  </summary>
                  <p className="px-5 pb-5 leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(HOME_FAQ)).replace(/</g, '\\u003c') }}
          />
        </section>

        {/* ---------- Contact ---------- */}
        <section id="contact" aria-labelledby="contact-title" className="tone-dark bg-bg py-16 sm:py-24">
          <div className="container-site grid gap-10 lg:grid-cols-2">
            <div>
              <SectionHeading
                id="contact-title"
                eyebrow="צור קשר"
                title="נשמח לתת הצעת מחיר"
                lead="ספרו לנו על המבנה ועל המערכת שאתם צריכים. אפשר להתקשר, לשלוח וואטסאפ או להשאיר פרטים בטופס."
              />
              <ul className="mt-8 grid gap-3 sm:grid-cols-2">
                <li>
                  <a href={COMPANY.phoneHref} className="card flex h-full items-center gap-4 p-4 hover:border-accent">
                    <span className="icon-tile h-12 w-12"><PhoneIcon className="h-6 w-6" /></span>
                    <span><span className="block text-muted">טלפון</span><span className="text-lg font-bold text-fg" dir="ltr">{COMPANY.phone}</span></span>
                  </a>
                </li>
                <li>
                  <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="card flex h-full items-center gap-4 p-4 hover:border-accent">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[0.875rem] bg-[#0e7a3f] text-white"><WhatsAppIcon className="h-6 w-6" /></span>
                    <span><span className="block text-muted">וואטסאפ</span><span className="text-lg font-bold text-fg" dir="ltr">{COMPANY.whatsappDisplay}</span></span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${COMPANY.email}`} className="card flex h-full items-center gap-4 p-4 hover:border-accent">
                    <span className="icon-tile h-12 w-12"><MailIcon className="h-6 w-6" /></span>
                    <span><span className="block text-muted">אימייל</span><span className="text-lg font-bold text-fg">{COMPANY.email}</span></span>
                  </a>
                </li>
                <li>
                  <div className="card flex h-full items-center gap-4 p-4">
                    <span className="icon-tile h-12 w-12"><ClockIcon className="h-6 w-6" /></span>
                    <span><span className="block text-muted">שעות פעילות</span><span className="font-bold text-fg">{COMPANY.hours.days}<br />{COMPANY.hours.time}</span></span>
                  </div>
                </li>
              </ul>

              <div className="card mt-3 p-4">
                <p className="flex items-center gap-4">
                  <span className="icon-tile h-12 w-12"><PinIcon className="h-6 w-6" /></span>
                  <span><span className="block text-muted">כתובת</span><span className="text-lg font-bold text-fg">{COMPANY.address.full}</span></span>
                </p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <a href={COMPANY.wazeLink} target="_blank" rel="noopener noreferrer" className="nav-chip justify-center">
                    <span className="waze-badge"><WazeIcon className="h-4 w-4" /></span>
                    ניווט ב-Waze
                  </a>
                  <a href={COMPANY.mapsLink} target="_blank" rel="noopener noreferrer" className="nav-chip justify-center">
                    <span className="maps-badge"><GoogleMapsIcon className="h-4 w-4" /></span>
                    Google Maps
                  </a>
                </div>
              </div>
            </div>

            <ContactForm />
          </div>
        </section>
      </main>

      <Footer />
      <ActionBar />
    </>
  );
}
