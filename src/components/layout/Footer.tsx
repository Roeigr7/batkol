'use client';

import Image from 'next/image';
import { COMPANY, NAV_LINKS, SERVICES, SERVICE_CARDS } from '@/lib/constants';
import { useTheme } from '@/context/ThemeContext';

// Reusable phone icon component
const PhoneIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

// Reusable email icon component
const EmailIcon = ({ className = "w-5 h-5" }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
);

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { theme } = useTheme();
  const isLight = theme === 'light';
  
  return (
    <footer 
      // On phones, room for the fixed bottom bar (ContactBar)
      className={`max-md:pb-[calc(80px+env(safe-area-inset-bottom))] border-t transition-colors duration-300 ${
        isLight 
          ? 'bg-neutral-100 border-neutral-200' 
          : 'bg-black border-neutral-800'
      }`} 
      
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 py-10">
        <div className="grid md:grid-cols-5 gap-8 mb-8">
          {/* Company Info */}
          <div className="md:col-span-2">
            <div className={`rounded-lg p-4 inline-block mb-4 ${isLight ? 'bg-neutral-200' : 'bg-white'}`}>
              <Image
                src="/logo-dark.svg"
                alt={`${COMPANY.name} לוגו`}
                width={97}
                height={40}
                className="h-10 w-auto"
              />
            </div>
            <p className={`text-base max-w-md ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`}>
              מאז {COMPANY.foundedYear}, {COMPANY.name} מספקת פתרונות מקצועיים למערכות מתח נמוך, אבטחה וגילוי אש. מוסמכי מכון התקנים.
            </p>
          </div>

          {/* Quick Links */}
          <nav aria-label="קישורים בתחתית האתר">
            <h2 className={`text-base font-semibold mb-4 ${isLight ? 'text-neutral-900' : 'text-white'}`}>קישורים מהירים</h2>
            <ul className="space-y-2">
              {NAV_LINKS.slice(0, 5).map((link) => (
                <li key={link.href}>
                  <a 
                    href={link.href} 
                    className={`hover:text-accent transition-colors ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Services - Combined on mobile */}
          <div className="md:contents">
            <div>
              <h2 className={`text-base font-semibold mb-4 ${isLight ? 'text-neutral-900' : 'text-white'}`}>מוצרים</h2>
              <ul className="space-y-2 grid grid-cols-2 md:grid-cols-1 gap-x-4 gap-y-2">
                {SERVICES.map((service) => {
                  // Map service IDs to product slugs
                  const serviceToSlug: Record<string, string> = {
                    security: '/products/security-cameras',
                    pa: '/products/pa-equipment',
                    fire: '/products/fire-detection',
                    maintenance: '/#contact',
                  };
                  const href = serviceToSlug[service.id] || '/products';
                  return (
                    <li key={service.id}>
                      <a 
                        href={href}
                        className={`hover:text-accent transition-colors ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`}
                      >
                        {service.title}
                      </a>
                    </li>
                  );
                })}
                <li>
                  <a 
                    href="/products/security-cameras" 
                    className={`hover:text-accent transition-colors ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`}
                  >
                    מצלמות אבטחה
                  </a>
                </li>
                {/* More services - shown inline on mobile */}
                {SERVICE_CARDS.slice(1, 5).map((item) => (
                  <li key={item.title} className="md:hidden">
                    <a 
                      href={`/products/${item.slug}`}
                      className={`hover:text-accent transition-colors ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`}
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* More Services - Hidden on mobile */}
            <div className="hidden md:block">
              <div className="font-semibold text-transparent mb-4 select-none" aria-hidden="true">&nbsp;</div>
              <ul className="space-y-2">
                {SERVICE_CARDS.slice(1, 5).map((item) => (
                  <li key={item.title}>
                    <a 
                      href={`/products/${item.slug}`}
                      className={`hover:text-accent transition-colors ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`}
                    >
                      {item.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={`border-t pt-8 flex flex-col md:flex-row justify-between items-center gap-4 ${isLight ? 'border-neutral-300' : 'border-neutral-800'}`}>
          <p className={`text-sm ${isLight ? 'text-neutral-600' : 'text-neutral-400'}`}>
            © {currentYear} {COMPANY.fullName}. כל הזכויות שמורות.
            <span aria-hidden="true"> | </span>
            <a href="/accessibility" className="inline-block py-1 underline underline-offset-4 hover:text-accent transition-colors">הצהרת נגישות</a>
            <span aria-hidden="true"> | </span>
            <a href="/privacy" className="inline-block py-1 underline underline-offset-4 hover:text-accent transition-colors">מדיניות פרטיות</a>
          </p>
          <div className="flex gap-4">
            {/* WhatsApp */}
            <a 
              href={COMPANY.whatsapp}
              className={`hover:text-[#25D366] transition-colors ${isLight ? 'text-neutral-500' : 'text-neutral-400'}`}
              aria-label="וואטסאפ"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </a>
            {/* Waze */}
            <a 
              href={COMPANY.wazeLink}
              className={`hover:text-[#33CCFF] transition-colors ${isLight ? 'text-neutral-500' : 'text-neutral-400'}`}
              aria-label="נווט אלינו בוויז"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M13.218 0C9.915 0 6.835 1.49 4.723 4.148c-1.515 1.913-2.31 4.272-2.31 6.706v1.739c0 .894-.62 1.738-1.862 1.813-.298.025-.547.224-.547.522-.05.82.82 2.31 2.012 3.502.82.844 1.788 1.515 2.832 2.036a3 3 0 0 0 2.955 3.528 2.966 2.966 0 0 0 2.931-2.385h2.509c.323 1.689 2.086 2.856 3.974 2.21 1.64-.546 2.36-2.409 1.763-3.924a12.84 12.84 0 0 0 1.838-1.465 10.73 10.73 0 0 0 3.18-7.65c0-2.882-1.118-5.589-3.155-7.625A10.899 10.899 0 0 0 13.218 0zm0 1.217c2.558 0 4.967.994 6.78 2.807a9.525 9.525 0 0 1 2.807 6.78A9.526 9.526 0 0 1 20 17.585a9.647 9.647 0 0 1-6.78 2.807h-2.46a3.008 3.008 0 0 0-2.93-2.41 3.03 3.03 0 0 0-2.534 1.367v.024a8.945 8.945 0 0 1-2.41-1.788c-.844-.844-1.316-1.614-1.515-2.11a2.858 2.858 0 0 0 1.441-.846 2.959 2.959 0 0 0 .795-2.036v-1.789c0-2.11.696-4.197 2.012-5.861 1.863-2.385 4.62-3.726 7.6-3.726zm-2.41 5.986a1.192 1.192 0 0 0-1.191 1.192 1.192 1.192 0 0 0 1.192 1.193A1.192 1.192 0 0 0 12 8.395a1.192 1.192 0 0 0-1.192-1.192zm7.204 0a1.192 1.192 0 0 0-1.192 1.192 1.192 1.192 0 0 0 1.192 1.193 1.192 1.192 0 0 0 1.192-1.193 1.192 1.192 0 0 0-1.192-1.192zm-7.377 4.769a.596.596 0 0 0-.546.845 4.813 4.813 0 0 0 4.346 2.757 4.77 4.77 0 0 0 4.347-2.757.596.596 0 0 0-.547-.845h-.025a.561.561 0 0 0-.521.348 3.59 3.59 0 0 1-3.254 2.061 3.591 3.591 0 0 1-3.254-2.061.64.64 0 0 0-.546-.348z"/>
              </svg>
            </a>
            {/* Email */}
            <a 
              href={`mailto:${COMPANY.email}`}
              className={`hover:text-accent transition-colors ${isLight ? 'text-neutral-500' : 'text-neutral-400'}`}
              aria-label="שליחת דוא״ל"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </a>
            {/* Phone */}
            <a 
              href={`tel:${COMPANY.phone}`}
              className={`hover:text-accent transition-colors ${isLight ? 'text-neutral-500' : 'text-neutral-400'}`}
              aria-label={`התקשרו: ${COMPANY.phone}`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
