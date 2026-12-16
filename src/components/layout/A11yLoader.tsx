'use client';

import dynamic from 'next/dynamic';

// The accessibility menu is large and not needed for first paint, so it loads after the page.
const AccessibilityButton = dynamic(
  () => import('./AccessibilityButton').then((m) => m.AccessibilityButton),
  { ssr: false },
);

export function A11yLoader() {
  return <AccessibilityButton />;
}
