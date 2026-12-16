import Link from 'next/link';
import { COMPANY, NAV_LINKS, EXPERTISE_ICONS } from '@/lib/constants';
import { Logo } from '@/components/brand/Logo';
import { PhoneIcon, MailIcon, PinIcon, ClockIcon, WhatsAppIcon, WazeIcon, GoogleMapsIcon } from '@/components/ui/Icons';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer-safe tone-dark border-t border-line bg-bg">
      <div className="container-site grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-4">
        {/* Business card: same name, address and phone as the Google Business Profile */}
        <div className="lg:col-span-1">
          <Link href="/" aria-label={`${COMPANY.name}, לדף הבית`} className="inline-block text-fg">
            <Logo className="h-10 w-auto" />
          </Link>
          <p className="mt-4 font-bold text-fg">{COMPANY.fullName}</p>
          <p className="mt-2 text-muted">
            מערכות גילוי אש, כיבוי אש, כריזת חירום, הגברה, אזעקה, אינטרקום ובקרת כניסה. באר שבע והדרום, מאז {COMPANY.foundedYear}.
          </p>
        </div>

        <nav aria-label="ניווט בתחתית העמוד">
          <h2 className="font-bold text-fg">ניווט</h2>
          <ul className="mt-4 space-y-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="inline-flex min-h-10 items-center text-muted hover:text-fg">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="מערכות ומוצרים">
          <h2 className="font-bold text-fg">מערכות</h2>
          <ul className="mt-4 grid grid-cols-1 gap-x-4 gap-y-1">
            {EXPERTISE_ICONS.map((p) => (
              <li key={p.slug}>
                <Link href={`/products/${p.slug}`} className="inline-flex min-h-10 items-center text-muted hover:text-fg">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-bold text-fg">יצירת קשר</h2>
          <address className="mt-4 space-y-3 not-italic">
            <a href={COMPANY.phoneHref} className="flex items-center gap-3 text-muted hover:text-fg">
              <PhoneIcon className="h-5 w-5 text-accent" />
              <span dir="ltr">{COMPANY.phone}</span>
            </a>
            <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-muted hover:text-fg">
              <WhatsAppIcon className="h-5 w-5 text-accent" />
              <span>וואטסאפ <span dir="ltr">{COMPANY.whatsappDisplay}</span></span>
            </a>
            <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-3 text-muted hover:text-fg">
              <MailIcon className="h-5 w-5 text-accent" />
              {COMPANY.email}
            </a>
            <p className="flex items-center gap-3 text-muted">
              <PinIcon className="h-5 w-5 shrink-0 text-accent" />
              {COMPANY.address.full}
            </p>
            <p className="flex items-center gap-3 text-muted">
              <ClockIcon className="h-5 w-5 shrink-0 text-accent" />
              {COMPANY.hours.days}, {COMPANY.hours.time}
            </p>
          </address>
          <div className="mt-5 flex gap-3">
            <a href={COMPANY.wazeLink} target="_blank" rel="noopener noreferrer" className="nav-chip">
              <span className="waze-badge"><WazeIcon className="h-4 w-4" /></span>
              Waze
            </a>
            <a href={COMPANY.mapsLink} target="_blank" rel="noopener noreferrer" className="nav-chip">
              <span className="maps-badge"><GoogleMapsIcon className="h-4 w-4" /></span>
              Google Maps
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container-site flex flex-col gap-2 py-5 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} {COMPANY.fullName}. כל הזכויות שמורות.</p>
        </div>
      </div>
    </footer>
  );
}
