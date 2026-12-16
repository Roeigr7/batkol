'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { NAV_LINKS, COMPANY, EXPERTISE_ICONS } from '@/lib/constants';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from './ThemeToggle';
import { PhoneIcon, ChevronIcon } from '@/components/ui/Icons';

export function Header() {
  const [open, setOpen] = useState(false);
  // Close the mobile menu on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="tone-dark fixed inset-x-0 top-0 z-50 border-b border-line bg-bg/95 backdrop-blur-md">
      <div className="container-site flex h-[var(--header-h)] items-center gap-4">
        <Link href="/" className="flex shrink-0 items-center py-2 text-fg" aria-label={`${COMPANY.name}, לדף הבית`}>
          <Logo className="h-8 w-auto sm:h-9" />
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="ניווט ראשי" className="hidden flex-1 justify-center lg:flex">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) =>
              link.href === '/products' ? (
                <li key={link.href} className="group relative">
                  <Link
                    href="/products"
                    className="flex items-center gap-1 rounded-lg px-3 py-2 font-medium text-muted transition-colors hover:text-fg group-focus-within:text-fg"
                  >
                    {link.label}
                    <ChevronIcon className="h-4 w-4 transition-transform group-hover:rotate-180" />
                  </Link>
                  <div className="invisible absolute right-0 top-full pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                    <ul className="card w-72 p-2 shadow-2xl">
                      {EXPERTISE_ICONS.map((p) => (
                        <li key={p.slug}>
                          <Link
                            href={`/products/${p.slug}`}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-fg hover:bg-elev"
                          >
                            <span className="icon-tile h-8 w-8 rounded-lg p-1.5">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={p.src} alt="" width={20} height={20} className="h-5 w-5" />
                            </span>
                            {p.title}
                          </Link>
                        </li>
                      ))}
                      <li className="mt-1 border-t border-line pt-1">
                        <Link href="/products" className="block rounded-lg px-3 py-2.5 text-sm font-bold text-accent hover:bg-elev">
                          לכל המוצרים והמערכות
                        </Link>
                      </li>
                    </ul>
                  </div>
                </li>
              ) : (
                <li key={link.href}>
                  <a href={link.href} className="rounded-lg px-3 py-2 font-medium text-muted transition-colors hover:text-fg">
                    {link.label}
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="ms-auto flex items-center gap-2 lg:ms-0">
          <ThemeToggle />
          <a href={COMPANY.phoneHref} className="btn btn-primary hidden min-h-11 px-4 md:inline-flex" aria-label={`התקשרו אלינו: ${COMPANY.phone}`}>
            <PhoneIcon className="h-4 w-4" />
            <span dir="ltr">{COMPANY.phone}</span>
          </a>
          <button
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-fg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'סגירת תפריט' : 'פתיחת תפריט'}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <nav
        id="mobile-menu"
        aria-label="ניווט ראשי"
        hidden={!open}
        className="max-h-[calc(100dvh-var(--header-h))] overflow-y-auto border-t border-line bg-bg lg:hidden"
      >
        <ul className="container-site py-3">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center rounded-lg px-2 text-lg font-medium text-fg hover:bg-elev"
              >
                {link.label}
              </a>
            </li>
          ))}
          <li className="mt-3 grid grid-cols-2 gap-3">
            <a href={COMPANY.phoneHref} className="btn btn-primary">
              <PhoneIcon className="h-4 w-4" />
              חייגו
            </a>
            <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
              וואטסאפ
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
