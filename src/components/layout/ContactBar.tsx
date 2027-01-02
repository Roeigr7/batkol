'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { COMPANY } from '@/lib/constants';
import { useTheme } from '@/context/ThemeContext';
import { useHashNavigation, useScrollY } from '@/lib/scroll';
import { PhoneIcon, WhatsAppIcon } from '@/components/ui/ContactIcons';
import { WhatsAppButton } from './WhatsAppButton';

/**
 * Ways to contact us that stay on screen: a bottom bar on phones, the round WhatsApp button elsewhere.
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
    <>
      <WhatsAppButton hiddenOnMobile={visible} />
      <div
        role="group"
        aria-label="יצירת קשר מהירה"
        inert={!visible}
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 flex gap-2 px-3 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] border-t backdrop-blur-md slide-motion ${
          isLight ? 'bg-white/97 border-neutral-200' : 'bg-[#1a1a1a]/97 border-neutral-700/50'
        } ${visible ? '' : 'translate-y-full opacity-0'}`}
      >
        <Link
          href="/#contact"
          onClick={(e) => onHashLink(e, '/#contact')}
          className="flex-[3] h-12 flex items-center justify-center rounded-lg text-white font-semibold transition-transform duration-150 active:scale-[0.97]"
          style={{ background: 'linear-gradient(135deg, #b35f00 0%, #bf1a22 100%)' }}
        >
          קבלו הצעת מחיר
        </Link>
        <a
          href={COMPANY.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="שלחו וואטסאפ"
          className="flex-1 h-12 flex items-center justify-center rounded-lg bg-[#1a7f4b] text-white transition-transform duration-150 active:scale-[0.97]"
        >
          <WhatsAppIcon className="w-6 h-6" />
        </a>
        <a
          href={`tel:${COMPANY.phoneInternational}`}
          aria-label={`התקשרו: ${COMPANY.phone}`}
          className={`flex-1 h-12 flex items-center justify-center rounded-lg border transition-transform duration-150 active:scale-[0.97] ${
            isLight ? 'border-neutral-500 text-neutral-800' : 'border-neutral-500 text-white'
          }`}
        >
          <PhoneIcon className="w-6 h-6" />
        </a>
      </div>
    </>
  );
}
