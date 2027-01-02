'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { COMPANY } from '@/lib/constants';
import { useTheme } from '@/context/ThemeContext';
import { useHashNavigation, useScrollY } from '@/lib/scroll';
import { PhoneIcon, WhatsAppIcon } from '@/components/ui/ContactIcons';

/**
 * Ways to contact us that stay on screen on phones: a bar at the bottom.
 * On the home page the bar waits until the hero's own buttons are scrolled away, and leaves while the contact form is on screen.
 */
export function ContactBar() {
  const isLight = useTheme().theme === 'light';
  const isHome = usePathname() === '/';
  const onHashLink = useHashNavigation();
  const [pastHero, setPastHero] = useState(false);
  const [formInView, setFormInView] = useState(false);

  useScrollY((y) => setPastHero(y > 220));

  useEffect(() => {
    const form = document.getElementById('contact');
    if (!form) return;
    const observer = new IntersectionObserver(([entry]) => setFormInView(entry.isIntersecting), {
      rootMargin: '0px 0px -25% 0px',
    });
    observer.observe(form);
    return () => observer.disconnect();
  }, []);

  const visible = (!isHome || pastHero) && !formInView;

  return (
    <div
      role="group"
      aria-label="יצירת קשר מהירה"
      inert={!visible}
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 flex gap-2 px-3 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] border-t backdrop-blur-md slide-motion ${
        isLight ? 'bg-white/97 border-neutral-200' : 'bg-[#1a1a1a]/97 border-neutral-700/50'
      } ${visible ? '' : 'translate-y-full opacity-0'}`}
    >
      {/* A phone call is what the site is after, so it comes first and largest */}
      <a
        href={`tel:${COMPANY.phoneInternational}`}
        className="flex-[2] h-12 flex items-center justify-center gap-2 rounded-lg text-white font-semibold whitespace-nowrap transition-transform duration-150 active:scale-[0.97]"
        style={{ background: 'linear-gradient(135deg, #b35f00 0%, #bf1a22 100%)' }}
      >
        <PhoneIcon />
        התקשרו עכשיו
      </a>
      <a
        href={COMPANY.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="שלחו וואטסאפ"
        className="w-12 h-12 flex-none flex items-center justify-center rounded-lg bg-[#1a7f4b] text-white transition-transform duration-150 active:scale-[0.97]"
      >
        <WhatsAppIcon className="w-6 h-6" />
      </a>
      <Link
        href="/#contact"
        onClick={(e) => onHashLink(e, '/#contact')}
        className={`flex-1 h-12 px-2 flex items-center justify-center rounded-lg border border-neutral-500 text-sm font-semibold whitespace-nowrap transition-transform duration-150 active:scale-[0.97] ${
          isLight ? 'text-neutral-800' : 'text-white'
        }`}
      >
        הצעת מחיר
      </Link>
    </div>
  );
}
