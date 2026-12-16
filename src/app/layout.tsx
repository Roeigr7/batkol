import type { Metadata, Viewport } from "next";
import { Heebo } from "next/font/google";
import "./globals.css";
import { siteMetadata, siteSchema } from "@/lib/seo";
import { ThemeProvider, themeInitScript } from "@/context/ThemeContext";
import { LogoSprite } from "@/components/brand/Logo";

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
  themeColor: "#121110",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" suppressHydrationWarning>
      <head>
        {/* Apply the saved theme before first paint */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {/* Structured data: business, website and services in one graph */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className={`${heebo.variable} font-sans antialiased tone-light bg-bg`} suppressHydrationWarning>
        <LogoSprite />
        <ThemeProvider>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
