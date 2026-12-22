/**
 * Permanent redirects from the old WordPress site (batkol.co.il/מוצרים/...) to the matching page.
 *
 * Google still lists many of these addresses, so each one points to its own replacement
 * instead of the home page. They live in the code, not in the hosting dashboard, so they
 * keep working on any host.
 */
type Redirect = { source: string; destination: string; permanent: true };

const PRODUCT_PAGES: Record<string, string> = {
  'מערכות-הגברה': 'amplification',
  'ציוד-כריזה-מקצועי': 'pa-equipment',
  'מערכות-כריזה-משולבות': 'integrated-pa',
  'מערכות-גילוי-פריצה': 'burglar-alarm',
  'מערכות-שחרור-עשן': 'smoke-release',
  'אינטרקום-ובקרת-כניסה': 'intercom',
  // Not seen in search results; addresses follow the old site's naming
  'גילוי-וכיבוי-אש': 'fire-detection',
  'מערכות-גילוי-וכיבוי-אש': 'fire-detection',
  'מערכות-גילוי-אש': 'fire-detection',
  'מצלמות-אבטחה': 'security-cameras',
  'שעוני-צלצולים': 'bell-clocks',
  'מערכות-קריאת-מצוקה': 'emergency-call',
};

const AMPLIFICATION_PAGES: Record<string, string> = {
  'רמקולים-מוגברים-ומערכות-הגברה-קומפקט': 'powered-speakers',
  'רמקולים-שקועי-קיר-תקרה-ותלייה': 'ceiling-wall-speakers',
  'מערכות-הדרכה-תרגום-והשמעה-אלחוטיות': 'guide-translation-systems',
  'מכשירי-הגברה-והשמעה-מיוחדים': 'special-devices',
  'כבלים': 'cables',
  // Not seen in search results; addresses follow the old site's naming
  'מיקרופונים-אלחוטיים': 'wireless-microphones',
  'מיקסרים': 'mixers',
  'מגברים': 'amplifiers',
};

// Requests arrive percent-encoded, so the Hebrew paths are matched in that form
const to = (path: string, destination: string): Redirect => ({
  source: path.split('/').map((s) => (s.startsWith(':') ? s : encodeURIComponent(s))).join('/'),
  destination,
  permanent: true,
});

export const legacyRedirects: Redirect[] = [
  ...Object.entries(AMPLIFICATION_PAGES).map(([old, slug]) =>
    to(`/מוצרים/מערכות-הגברה/${old}`, `/products/amplification/${slug}`),
  ),
  // ":rest*" also covers sub-pages, such as the amplification categories
  ...Object.entries(PRODUCT_PAGES).map(([old, slug]) => to(`/מוצרים/${old}/:rest*`, `/products/${slug}`)),
  to('/מוצרים/:rest*', '/products'),
  to('/צור-קשר', '/#contact'),
  to('/אודות', '/#about'),
];
