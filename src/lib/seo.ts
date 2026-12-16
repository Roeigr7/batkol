import type { Metadata } from 'next';
import { COMPANY, EXPERTISE_ICONS } from './constants';

export const siteUrl = 'https://www.batkol.co.il';

const DEFAULT_TITLE = 'מערכות גילוי אש, כריזה ואבטחה בבאר שבע | ב.ק. בת-קול';
const DEFAULT_DESCRIPTION =
  'ב.ק. בת-קול מבאר שבע: התקנה ותחזוקה של גילוי וכיבוי אש, כריזת חירום, הגברה, אזעקה, מצלמות, אינטרקום ובקרת כניסה. מוסמכי מכון התקנים, מאז 1982. 08-627-6698';

export const siteMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${COMPANY.name}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: COMPANY.name,
  authors: [{ name: COMPANY.fullName }],
  creator: COMPANY.fullName,
  publisher: COMPANY.fullName,
  formatDetection: { email: false, address: false, telephone: true },
  openGraph: {
    type: 'website',
    locale: 'he_IL',
    url: siteUrl,
    siteName: COMPANY.name,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${COMPANY.fullName}: ${COMPANY.tagline}` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ['/og-image.png'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
  manifest: '/manifest.json',
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } }
    : {}),
  alternates: { canonical: '/' },
  category: 'business',
};

/** Per-product metadata: own title, description, canonical and share image. */
export function productMetadata(slug: string): Metadata {
  const p = EXPERTISE_ICONS.find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${p.title} בבאר שבע והדרום`;
  const description = `${p.description} התקנה, תחזוקה ושירות בבאר שבע והדרום על ידי ב.ק. בת-קול, מאז 1982. ${COMPANY.phone}`;
  const url = `/products/${p.slug}`;
  return {
    title: { absolute: `${title} | ${COMPANY.name}` },
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: 'he_IL',
      url,
      siteName: COMPANY.name,
      title: `${title} | ${COMPANY.name}`,
      description,
      images: [{ url: p.bg, alt: p.title }],
    },
    twitter: { card: 'summary_large_image', title: `${title} | ${COMPANY.name}`, description, images: [p.bg] },
  };
}

export function productSchema(slug: string) {
  const p = EXPERTISE_ICONS.find((x) => x.slug === slug);
  if (!p) return null;
  const url = `${siteUrl}/products/${p.slug}`;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${url}#service`,
        name: p.title,
        description: p.description,
        url,
        image: `${siteUrl}${p.bg}`,
        serviceType: p.title,
        provider: { '@id': `${siteUrl}/#business` },
        areaServed: [
          { '@type': 'City', name: 'באר שבע' },
          { '@type': 'AdministrativeArea', name: 'מחוז הדרום' },
        ],
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'דף הבית', item: siteUrl },
          { '@type': 'ListItem', position: 2, name: 'מוצרים', item: `${siteUrl}/products` },
          { '@type': 'ListItem', position: 3, name: p.title, item: url },
        ],
      },
    ],
  };
}

/** FAQPage structured data built from the FAQ shown on the page (answers match the visible text). */
export function faqSchema(items: ReadonlyArray<{ q: string; a: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

/**
 * Site-wide graph. Name, address, phone and coordinates match the Google Business Profile
 * exactly (NAP consistency is a local-ranking signal). Ratings are not marked up: Google
 * ignores self-published review markup for LocalBusiness.
 */
export const siteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: COMPANY.name,
      alternateName: [COMPANY.legalName, COMPANY.nameEn],
      inLanguage: 'he-IL',
      publisher: { '@id': `${siteUrl}/#business` },
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${siteUrl}/#business`,
      name: COMPANY.legalName,
      alternateName: [COMPANY.name, COMPANY.nameEn, 'בת קול מערכות'],
      description: COMPANY.description,
      url: siteUrl,
      logo: `${siteUrl}/logo.png`,
      image: [`${siteUrl}/og-image.png`, `${siteUrl}/logo.png`],
      telephone: COMPANY.phoneInternational,
      email: COMPANY.email,
      foundingDate: COMPANY.foundedYear.toString(),
      address: {
        '@type': 'PostalAddress',
        streetAddress: COMPANY.address.street,
        addressLocality: COMPANY.address.city,
        addressRegion: 'מחוז הדרום',
        postalCode: COMPANY.address.zip,
        addressCountry: 'IL',
      },
      geo: { '@type': 'GeoCoordinates', latitude: COMPANY.geo.lat, longitude: COMPANY.geo.lng },
      hasMap: COMPANY.mapsLink,
      sameAs: [COMPANY.mapsLink],
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '08:00',
        closes: '17:00',
      },
      areaServed: [
        { '@type': 'City', name: 'באר שבע' },
        { '@type': 'AdministrativeArea', name: 'הנגב' },
        { '@type': 'AdministrativeArea', name: 'מחוז הדרום' },
      ],
      knowsAbout: [
        'מערכות גילוי אש', 'כיבוי אש', 'כריזת חירום', 'כריזה משולבת גילוי אש', 'מערכות הגברה',
        'מערכות אזעקה', 'מצלמות אבטחה', 'אינטרקום', 'בקרת כניסה', 'שחרור עשן', 'ת"י 1220',
      ],
      hasCredential: {
        '@type': 'EducationalOccupationalCredential',
        name: 'הסמכת מכון התקנים הישראלי לבדיקות ותחזוקה של מערכות גילוי וכיבוי אש',
        recognizedBy: { '@type': 'Organization', name: 'מכון התקנים הישראלי' },
      },
      contactPoint: [
        {
          '@type': 'ContactPoint',
          telephone: COMPANY.phoneInternational,
          email: COMPANY.email,
          contactType: 'customer service',
          availableLanguage: ['Hebrew', 'English'],
          areaServed: 'IL',
        },
        {
          '@type': 'ContactPoint',
          telephone: '+972-52-392-0423',
          contactType: 'sales',
          availableLanguage: ['Hebrew'],
        },
      ],
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'מערכות גילוי אש, כריזה ואבטחה',
        itemListElement: EXPERTISE_ICONS.map((p) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: p.title,
            description: p.description,
            url: `${siteUrl}/products/${p.slug}`,
          },
        })),
      },
    },
  ],
};
