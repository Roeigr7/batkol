import type { Metadata, Viewport } from "next";
import { Heebo } from "next/font/google";
import "./globals.css";
// Swiper CSS - imported once globally for all sliders
import 'swiper/css';
import 'swiper/css/pagination';
import 'swiper/css/navigation';
import 'swiper/css/effect-fade';
import { siteMetadata, siteSchema } from "@/lib/seo";
import { ThemeProvider, themeInitScript } from "@/context/ThemeContext";
import { motionInitScript } from "@/lib/motion-init";

const heebo = Heebo({
  variable: "--font-heebo",
  subsets: ["latin", "hebrew"],
  display: "swap",
  preload: true,
  fallback: ['system-ui', 'arial'],
});

export const metadata: Metadata = siteMetadata;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover", // gives the bottom bar the real safe-area size on iPhones
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#171717" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme and animation choice before first paint */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: motionInitScript }} />
        {/* Structured data: business, website and services in one graph */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className={`${heebo.variable} font-sans antialiased`} suppressHydrationWarning>
        <a href="#main-content" className="skip-to-content">דלג לתוכן</a>
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
