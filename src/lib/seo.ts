import type { Metadata } from 'next';
import { COMPANY, EXPERTISE_ICONS } from './constants';
import { SERVICE_CONTENT } from './service-content';

export const siteUrl = 'https://www.batkol.co.il';

const DEFAULT_TITLE = `מערכות גילוי אש, כריזה ואבטחה בבאר שבע | ${COMPANY.fullName}`;
const DEFAULT_DESCRIPTION =
  'ב.ק. בת-קול: מערכות גילוי אש, כיבוי אש, כריזת חירום, הגברה, אזעקה, מצלמות, אינטרקום ובקרת כניסה בבאר שבע והדרום. מוסמכי מכון התקנים, מאז 1982. 08-6276698';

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
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: `${COMPANY.name} - ${COMPANY.tagline}` }],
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
    apple: '/apple-touch-icon.png',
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
  const content = SERVICE_CONTENT[slug];
  const title = content?.metaTitle ?? `${p.title} בבאר שבע והדרום`;
  const description = content?.metaDescription ?? `${p.description} התקנה, תחזוקה ושירות על ידי בת-קול, מוסמכי מכון התקנים מאז 1982. 08-6276698`;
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
  const faq = SERVICE_CONTENT[slug]?.faq;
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
      ...(faq
        ? [
            {
              '@type': 'FAQPage',
              '@id': `${url}#faq`,
              mainEntity: faq.map((f) => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: { '@type': 'Answer', text: f.a },
              })),
            },
          ]
        : []),
    ],
  };
}

export const siteSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${siteUrl}/#website`,
      url: siteUrl,
      name: COMPANY.name,
      alternateName: COMPANY.nameEn,
      inLanguage: 'he-IL',
      publisher: { '@id': `${siteUrl}/#business` },
    },
    {
      '@type': 'LocalBusiness',
      '@id': `${siteUrl}/#business`,
      name: COMPANY.fullName,
      legalName: COMPANY.legalName,
      alternateName: [COMPANY.name, COMPANY.nameEn, 'בת-קול בע״מ'],
      description: DEFAULT_DESCRIPTION,
      url: siteUrl,
      logo: `${siteUrl}/logo-dark.png`,
      image: `${siteUrl}/og-image.png`,
      telephone: COMPANY.phoneInternational,
      email: COMPANY.email,
      foundingDate: COMPANY.foundedYear.toString(),
      address: {
        '@type': 'PostalAddress',
        streetAddress: COMPANY.address.street,
        addressLocality: COMPANY.address.city,
        addressRegion: 'מחוז הדרום',
        postalCode: '8489312',
        addressCountry: 'IL',
      },
      geo: { '@type': 'GeoCoordinates', latitude: COMPANY.geo.lat, longitude: COMPANY.geo.lng },
      hasMap: COMPANY.mapsLink,
      sameAs: [COMPANY.mapsLink],
      knowsAbout: ['מערכות גילוי אש', 'כיבוי אש', 'כריזת חירום', 'מערכות הגברה', 'מערכות אזעקה', 'מצלמות אבטחה', 'אינטרקום', 'בקרת כניסה'],
      priceRange: '$$',
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
        opens: '08:00',
        closes: '17:00',
      },
      areaServed: [
        { '@type': 'City', name: 'באר שבע' },
        { '@type': 'AdministrativeArea', name: 'מחוז הדרום' },
      ],
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: COMPANY.phoneInternational,
        email: COMPANY.email,
        contactType: 'customer service',
        availableLanguage: ['Hebrew', 'English'],
        areaServed: 'IL',
      },
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'מערכות מתח נמוך',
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
