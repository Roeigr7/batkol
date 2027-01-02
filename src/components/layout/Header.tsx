'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_LINKS, COMPANY, SERVICE_CARDS } from '@/lib/constants';
import { useHashNavigation, useHideOnScroll } from '@/lib/scroll';
import { useTheme } from '@/context/ThemeContext';
import { PhoneIcon, WhatsAppIcon } from '@/components/ui/ContactIcons';

/** The menu link of the page, or of the home page section, that is on screen. */
function useActiveLink() {
  const pathname = usePathname();
  const [section, setSection] = useState('home');

  useEffect(() => {
    if (pathname !== '/') return;
    // A section counts once it crosses the middle of the screen
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setSection(entry.target.id)),
      { rootMargin: '-50% 0px -50% 0px' },
    );
    NAV_LINKS.forEach(({ href }) => {
      const element = href.startsWith('/#') && document.getElementById(href.slice(2));
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [pathname]);

  return (href: string): 'page' | 'location' | undefined => {
    if (pathname === '/') return href === `/#${section}` ? 'location' : undefined;
    return pathname === href || pathname.startsWith(`${href}/`) ? 'page' : undefined;
  };
}

export function Header() {
  const { theme } = useTheme();
  const isLight = theme === 'light';
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProductsOpen, setIsProductsOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const productsButtonRef = useRef<HTMLButtonElement>(null);
  const activeLink = useActiveLink();
  const handleHashNavigation = useHashNavigation();

  // The bar never leaves while something in it is open or has the keyboard focus
  const { hidden, show } = useHideOnScroll(
    () => isMenuOpen || isProductsOpen || !!navRef.current?.querySelector(':focus-visible'),
  );

  const closeMenu = () => {
    setIsMenuOpen(false);
    setIsProductsOpen(false);
  };
  const toggleMenu = () => (isMenuOpen ? closeMenu() : setIsMenuOpen(true));

  // While the mobile menu is open the page behind it does not scroll, and Escape closes it
  useLayoutEffect(() => {
    if (!isMenuOpen) return;
    const root = document.documentElement;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const close = () => {
      setIsMenuOpen(false);
      setIsProductsOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      close();
      menuButtonRef.current?.focus();
    };
    root.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', close);
    return () => {
      root.style.overflow = '';
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', close);
    };
  }, [isMenuOpen]);

  // Escape closes the desktop products list and returns the focus to its button
  const handleEscape = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || isMenuOpen || !isProductsOpen) return;
    setIsProductsOpen(false);
    productsButtonRef.current?.focus();
  };

  /** From the mobile menu: the page has to be free to scroll before it goes to the section. */
  const followFromMenu = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    flushSync(closeMenu);
    handleHashNavigation(e, href);
  };

  return (
    <header>
      {/* Dims the page behind the mobile menu; a tap on it closes the menu */}
      <div
        aria-hidden="true"
        onClick={closeMenu}
        className={`lg:hidden fixed inset-0 z-[55] bg-black/50 slide-motion ${
          isMenuOpen ? '' : 'opacity-0 pointer-events-none'
        }`}
      />
      <nav 
        ref={navRef}
        className={`fixed top-0 inset-x-0 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur-md z-[60] border-b slide-motion ${
          hidden ? '-translate-y-full' : ''
        } ${
          isLight 
            ? 'bg-white/97 border-neutral-200' 
            : 'bg-[#1a1a1a]/97 border-neutral-700/50'
        }`}
        aria-label="ניווט ראשי"
        onKeyDown={handleEscape}
        onFocus={show}
        onBlur={(e) => {
          // Tabbing out of the open menu would land behind it
          if (isMenuOpen && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) closeMenu();
        }}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">
            {/* Mobile Menu Button - first in RTL, so it sits on the right */}
            <button 
              ref={menuButtonRef}
              className={`lg:hidden w-11 h-11 -ms-2.5 flex items-center justify-center rounded-lg transition-all duration-200 hover:bg-black/5 active:scale-95 ${isLight ? 'text-neutral-700' : 'text-neutral-300'}`}
              aria-label={isMenuOpen ? "סגור תפריט ניווט" : "פתח תפריט ניווט"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              onClick={toggleMenu}
            >
              <div className="relative w-6 h-6">
                {/* Hamburger icon */}
                <svg 
                  className={`w-6 h-6 absolute inset-0 transition-all duration-300 ${
                    isMenuOpen ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'
                  }`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24" 
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
                {/* Close icon */}
                <svg 
                  className={`w-6 h-6 absolute inset-0 transition-all duration-300 ${
                    isMenuOpen ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
                  }`} 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24" 
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
            </button>

            {/* Logo - left side when the menu button is shown, right side on desktop */}
            <div className="flex items-center order-last lg:order-none">
              <a 
                href="/#home" 
                aria-label={`${COMPANY.name} - דף הבית`}
                className="flex items-center min-h-11"
                onClick={(e) => followFromMenu(e, '/#home')}
              >
                <Image
                  src={isLight ? "/logo-dark.svg" : "/logo-white.svg"}
                  alt={`${COMPANY.name} לוגו`}
                  width={68}
                  height={28}
                  className="h-7 w-auto"
                  priority
                />
              </a>
            </div>

            {/* Desktop Menu */}
            <ul className="hidden lg:flex items-center gap-8">
              {NAV_LINKS.map((link) => (
                <li key={link.href} className="relative">
                  {link.href === '/products' ? (
                    // Products with dropdown
                    <div 
                      className="relative"
                      onMouseEnter={() => setIsProductsOpen(true)}
                      onMouseLeave={() => setIsProductsOpen(false)}
                      onBlur={(e) => {
                        if (!e.currentTarget.contains(e.relatedTarget)) setIsProductsOpen(false);
                      }}
                    >
                      <div
                        className={`nav-link font-medium transition-colors duration-200 hover:text-accent flex items-center gap-1 ${
                          activeLink(link.href) ? 'nav-link-active text-accent' : isLight ? 'text-neutral-700' : 'text-neutral-300'
                        }`}
                      >
                        <Link href={link.href} aria-current={activeLink(link.href)}>{link.label}</Link>
                        <button
                          ref={productsButtonRef}
                          type="button"
                          aria-label="רשימת המוצרים"
                          aria-expanded={isProductsOpen}
                          aria-controls="products-dropdown"
                          // Hovering already opened the list, so only a keyboard press may close it
                          onClick={(e) => setIsProductsOpen(e.detail === 0 ? !isProductsOpen : true)}
                          className="cursor-pointer"
                        >
                          <svg
                            className={`w-4 h-4 transition-transform duration-200 ${isProductsOpen ? 'rotate-180' : ''}`}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                      </div>
                      
                      {/* Dropdown Menu */}
                      <div 
                        id="products-dropdown"
                        inert={!isProductsOpen}
                        className={`absolute top-full right-0 pt-2 w-64 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          isProductsOpen ? 'pointer-events-auto' : 'pointer-events-none'
                        }`}
                        style={{ 
                          zIndex: 100,
                          clipPath: isProductsOpen 
                            ? 'inset(0 0 0 0)' 
                            : 'inset(0 0 100% 0)',
                        }}
                      >
                        <div 
                          className={`rounded-xl shadow-2xl border overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                            isLight 
                              ? 'bg-white border-neutral-200' 
                              : 'bg-neutral-900 border-neutral-700'
                          } ${
                            isProductsOpen 
                              ? 'opacity-100 translate-y-0' 
                              : 'opacity-0 -translate-y-2'
                          }`}
                        >
                          <div 
                            className={`py-2 max-h-[280px] overflow-y-auto dropdown-scrollbar ${
                              isLight ? 'dropdown-scrollbar-light' : 'dropdown-scrollbar-dark'
                            }`}
                          >
                            {SERVICE_CARDS.map((product, idx) => (
                              <Link
                                key={product.slug}
                                href={`/products/${product.slug}`}
                                className={`focus-inset flex items-center gap-3 px-4 py-2.5 transition-all duration-200 ${
                                  isLight 
                                    ? 'hover:bg-neutral-100 text-neutral-700 hover:text-accent' 
                                    : 'hover:bg-neutral-800 text-neutral-300 hover:text-accent'
                                } ${
                                  isProductsOpen 
                                    ? 'opacity-100 translate-x-0' 
                                    : 'opacity-0 translate-x-2'
                                }`}
                                style={{
                                  transitionDelay: isProductsOpen ? `${idx * 30}ms` : '0ms'
                                }}
                              >
                                <div 
                                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
                                  style={{
                                    background: idx % 2 === 0 
                                      ? 'linear-gradient(135deg, rgba(217,126,0,0.15) 0%, rgba(191,26,34,0.15) 100%)'
                                      : 'linear-gradient(135deg, rgba(191,26,34,0.15) 0%, rgba(217,126,0,0.15) 100%)',
                                  }}
                                >
                                  <Image 
                                    src={product.src} 
                                    alt="" 
                                    width={18} 
                                    height={18}
                                    className="w-[18px] h-[18px]"
                                  />
                                </div>
                                <span className="text-sm font-medium">{product.title}</span>
                              </Link>
                            ))}
                          </div>
                          {/* View all link */}
                          <div 
                            className={`border-t px-4 py-3 transition-all duration-200 ${
                              isLight ? 'border-neutral-200 bg-neutral-50' : 'border-neutral-700 bg-neutral-800/50'
                            } ${
                              isProductsOpen 
                                ? 'opacity-100 translate-y-0' 
                                : 'opacity-0 translate-y-1'
                            }`}
                            style={{
                              transitionDelay: isProductsOpen ? `${SERVICE_CARDS.length * 30 + 50}ms` : '0ms'
                            }}
                          >
                            <Link
                              href="/products"
                              className="focus-inset flex items-center justify-center gap-2 text-sm font-semibold text-accent hover:underline"
                            >
                              צפה בכל המוצרים
                              <svg aria-hidden="true" className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                              </svg>
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    // Regular nav links
                    <a 
                      href={link.href}
                      onClick={(e) => handleHashNavigation(e, link.href)}
                      aria-current={activeLink(link.href)}
                      className={`nav-link font-medium transition-colors duration-200 hover:text-accent ${
                        activeLink(link.href) ? 'nav-link-active text-accent' : isLight ? 'text-neutral-700' : 'text-neutral-300'
                      }`}
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>

            {/* CTA Button */}
            <a 
              href={`tel:${COMPANY.phone}`} 
              className="hidden md:flex items-center gap-2 text-white px-6 py-2.5 rounded-lg font-semibold transition-all duration-300 hover:scale-105" 
              style={{ background: 'linear-gradient(135deg, #b35f00 0%, #bf1a22 100%)', boxShadow: '0 4px 15px rgba(217, 126, 0, 0.3)' }}
              aria-label={`התקשר אלינו: ${COMPANY.phone}`}
            >
              <PhoneIcon />
              <bdi dir="ltr">{COMPANY.phone}</bdi>
            </a>
          </div>
        </div>

        {/* Mobile Menu: hangs below the bar, over the dimmed page */}
        <div 
          id="mobile-menu"
          inert={!isMenuOpen}
          className={`lg:hidden absolute top-full inset-x-0 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] max-h-[calc(100dvh-64px)] md:max-h-[calc(100dvh-80px)] overflow-y-auto overscroll-contain shadow-2xl border-t slide-motion ${
            isLight ? 'bg-white border-neutral-200/60' : 'bg-[#1a1a1a] border-neutral-700/40'
          } ${isMenuOpen ? '' : 'invisible opacity-0 -translate-y-4'}`}
        >
          <div className="max-w-7xl mx-auto pt-2 pb-[calc(16px+env(safe-area-inset-bottom))]">
            <ul>
              {NAV_LINKS.map((link) => {
                const current = activeLink(link.href);
                const itemClass = `focus-inset w-full min-h-12 flex items-center justify-between px-6 sm:px-8 text-lg border-s-4 transition-colors duration-150 ${
                  current ? 'border-[#d97e00] font-bold text-accent' : 'border-transparent font-medium'
                } ${
                  isLight
                    ? `hover:text-accent hover:bg-neutral-100/70 ${current ? '' : 'text-neutral-700'}`
                    : `hover:text-accent hover:bg-white/5 ${current ? '' : 'text-neutral-300'}`
                }`;
                return (
                  <li key={link.href}>
                    {link.href === '/products' ? (
                      // Products with expandable submenu
                      <>
                        <button 
                          onClick={() => setIsProductsOpen(!isProductsOpen)}
                          aria-expanded={isProductsOpen}
                          aria-controls="mobile-products"
                          className={itemClass}
                        >
                          <span>{link.label}</span>
                          <svg aria-hidden="true" 
                            className={`w-5 h-5 transition-transform duration-200 ${isProductsOpen ? 'rotate-180' : ''}`} 
                            fill="none" 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                          </svg>
                        </button>
                        {/* Mobile Products Submenu */}
                        <div 
                          id="mobile-products"
                          className={`animate-fadeIn py-1 ms-6 sm:ms-8 border-s-2 ${isLight ? 'border-neutral-200' : 'border-neutral-700'} ${
                            isProductsOpen ? '' : 'hidden'
                          }`}
                        >
                          {SERVICE_CARDS.map((product) => (
                            <Link
                              key={product.slug}
                              href={`/products/${product.slug}`}
                              onClick={closeMenu}
                              className={`focus-inset min-h-11 flex items-center gap-3 px-5 text-base transition-colors duration-150 hover:text-accent ${
                                isLight ? 'text-neutral-600' : 'text-neutral-400'
                              }`}
                            >
                              <Image 
                                src={product.src} 
                                alt="" 
                                width={18} 
                                height={18}
                                className="w-[18px] h-[18px] opacity-60"
                              />
                              <span>{product.title}</span>
                            </Link>
                          ))}
                          <Link
                            href="/products"
                            onClick={closeMenu}
                            className="focus-inset min-h-11 flex items-center gap-2 px-5 text-base font-semibold text-accent"
                          >
                            צפה בכל המוצרים
                            <svg aria-hidden="true" className="w-4 h-4 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                            </svg>
                          </Link>
                        </div>
                      </>
                    ) : (
                      <a 
                        href={link.href}
                        aria-current={current}
                        onClick={(e) => followFromMenu(e, link.href)}
                        className={itemClass}
                      >
                        {link.label}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>

            {/* Quote, phone and WhatsApp */}
            <div className="grid grid-cols-2 gap-2 px-6 sm:px-8 pt-3">
              <Link
                href="/#contact"
                onClick={(e) => followFromMenu(e, '/#contact')}
                className="col-span-2 min-h-12 flex items-center justify-center text-white rounded-lg font-semibold transition-transform duration-150 active:scale-[0.97]"
                style={{ background: 'linear-gradient(135deg, #b35f00 0%, #bf1a22 100%)' }}
              >
                קבלו הצעת מחיר
              </Link>
              <a 
                href={`tel:${COMPANY.phoneInternational}`} 
                onClick={closeMenu}
                aria-label={`התקשרו: ${COMPANY.phone}`}
                className={`min-h-12 flex items-center justify-center gap-2 rounded-lg border border-neutral-500 font-semibold transition-transform duration-150 active:scale-[0.97] ${
                  isLight ? 'text-neutral-800' : 'text-white'
                }`}
              >
                <PhoneIcon />
                <bdi dir="ltr">{COMPANY.phone}</bdi>
              </a>
              <a
                href={COMPANY.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                onClick={closeMenu}
                className="min-h-12 flex items-center justify-center gap-2 rounded-lg bg-[#1a7f4b] text-white font-semibold transition-transform duration-150 active:scale-[0.97]"
              >
                <WhatsAppIcon />
                וואטסאפ
              </a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
