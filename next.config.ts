import type { NextConfig } from "next";
import { legacyRedirects } from "./src/lib/legacy-redirects";

const nextConfig: NextConfig = {
  // Enable React strict mode for better development
  reactStrictMode: true,

  // Inline the CSS in the HTML so the first paint does not wait for separate stylesheet requests
  experimental: {
    inlineCss: true,
  },
  
  // Optimize images
  images: {
    formats: ['image/avif', 'image/webp'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60 * 60 * 24 * 365, // 1 year cache
  },
  
  // Enable compression
  compress: true,
  
  // The leads dashboard is a static app whose scope is /dashboard/ (with the slash), so Next must not strip it there.
  // The trailing-slash redirect below keeps the default behaviour for every other page.
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      ...legacyRedirects, // old WordPress addresses
      { source: '/:path((?!dashboard/|api/).+)/', destination: '/:path', permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: '/dashboard/', destination: '/dashboard/index.html' },
        { source: '/dashboard/install/', destination: '/dashboard/install/index.html' },
      ],
      afterFiles: [],
      fallback: [],
    };
  },

  // Headers for caching and security
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|jpeg|png|gif|ico|webp|avif)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/:all*(js|css)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        // The dashboard files keep their names between versions, so browsers must check for updates
        source: '/dashboard/:file*',
        headers: [{ key: 'Cache-Control', value: 'no-cache' }],
      },
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            // Only this site may show its pages inside a frame
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
