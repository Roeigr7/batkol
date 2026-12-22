"use client";

import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { Header } from './Header';
import { Footer } from './Footer';
import { WhatsAppButton } from './WhatsAppButton';
import { ThemeToggle } from './ThemeToggle';
import { useTheme } from '@/context/ThemeContext';
import { COMPANY } from '@/lib/constants';

const AccessibilityButton = dynamic(() => import('./AccessibilityButton').then((m) => m.AccessibilityButton), { ssr: false });

interface Props {
  breadcrumb: { label: string; href: string }[];
  title: string;
  subtitle: string;
  /** Background photo of the title area */
  bg: string;
  children: (isDark: boolean) => ReactNode;
}

/** Page frame for articles and category pages: same title area, background and contact box as the service pages. */
export function ContentPage({ breadcrumb, title, subtitle, bg, children }: Props) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const isLight = theme === 'light';
  const crumb = isLight ? 'text-gray-600 hover:text-gray-800' : 'text-white/70 hover:text-white';

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <main className="pt-20">
        <section className="relative py-16 sm:py-20 overflow-hidden">
          <div className={`absolute inset-0 ${isLight ? 'bg-gradient-to-br from-[#f8f6f5] to-[#f0ebe8]' : 'bg-black'}`}>
            <Image
              src={bg}
              alt=""
              fill
              preload
              sizes="100vw"
              className={`object-cover ${isLight ? 'opacity-10' : 'opacity-20'}`}
            />
            <div className={`absolute inset-0 bg-gradient-to-br ${isLight ? 'from-[#d97e00]/5 to-[#bf1a22]/5' : 'from-[#d97e00]/10 to-transparent'}`} />
          </div>
          <div className="relative z-10 max-w-6xl mx-auto px-6">
            <nav className="mb-6" aria-label="נתיב ניווט">
              <ol className="flex flex-wrap items-center gap-2 text-base">
                {breadcrumb.map((b) => (
                  <li key={b.href} className="flex items-center gap-2">
                    <Link href={b.href} className={`${crumb} transition-colors`}>{b.label}</Link>
                    <span className={isLight ? 'text-gray-400' : 'text-white/40'} aria-hidden>/</span>
                  </li>
                ))}
              </ol>
            </nav>
            <h1 className={`text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 ${isLight ? 'text-[#1a1a1a]' : 'text-white'}`}>{title}</h1>
            <p className={`text-base sm:text-lg max-w-3xl ${isLight ? 'text-gray-600' : 'text-white/80'}`}>{subtitle}</p>
          </div>
        </section>

        <section className={`py-12 ${isDark ? 'bg-gradient-to-br from-[#1a1a1a] via-[#151515] to-[#111111]' : 'bg-gradient-to-br from-[#f5f2f0] via-[#efe9e6] to-[#e8e2de]'}`}>
          <div className="max-w-6xl mx-auto px-6">
            {children(isDark)}
            <div className={`mt-14 py-10 px-6 sm:px-8 rounded-2xl text-center shadow-sm border ${isDark ? 'bg-[#252525] border-white/10' : 'bg-white border-gray-100'}`}>
              <h2 className={`text-xl font-bold mb-2 ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>רוצים לשמוע מה מתאים לכם?</h2>
              <p className={`text-base mb-6 ${isDark ? 'text-white/70' : 'text-[#555]'}`}>ספרו לנו על המקום, ותקבלו הצעת מחיר ללא עלות</p>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 justify-center">
                <a href={`tel:${COMPANY.phoneInternational}`} className="inline-flex items-center justify-center gap-2 text-base font-bold px-8 py-3 rounded-xl bg-gradient-to-r from-[#d97e00] to-[#bf1a22] text-white hover:shadow-lg transition-all">
                  התקשרו: <span dir="ltr">{COMPANY.phone}</span>
                </a>
                <a
                  href={`${COMPANY.whatsapp}?text=${encodeURIComponent(`שלום, קראתי באתר על ${title} ואשמח לפרטים.`)}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center justify-center text-base font-bold px-8 py-3 rounded-xl bg-[#1a7f4b] text-white hover:bg-[#146b3e] transition-colors"
                >
                  שלחו וואטסאפ
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ThemeToggle />
      <AccessibilityButton />
      <WhatsAppButton />
    </div>
  );
}
