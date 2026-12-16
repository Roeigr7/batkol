import { COMPANY } from '@/lib/constants';
import { PhoneIcon, WhatsAppIcon, WazeIcon } from '@/components/ui/Icons';
import { A11yLoader } from './A11yLoader';

/**
 * Contact shortcuts.
 * Phones: a fixed bar at the bottom (call, WhatsApp, navigate) so the main actions
 * are always one thumb-tap away and nothing floats over the content.
 * Desktop: one floating WhatsApp button.
 */
export function ActionBar() {
  return (
    <>
      <nav
        aria-label="פעולות מהירות"
        className="tone-dark fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="grid h-[4.25rem] grid-cols-3">
          <li>
            <a href={COMPANY.phoneHref} className="flex h-full flex-col items-center justify-center gap-1 text-sm font-bold text-fg">
              <span className="icon-tile h-8 w-8 rounded-full"><PhoneIcon className="h-4 w-4" /></span>
              חייגו
            </a>
          </li>
          <li>
            <a href={COMPANY.whatsapp} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col items-center justify-center gap-1 text-sm font-bold text-fg">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#0e7a3f] text-white"><WhatsAppIcon className="h-4 w-4" /></span>
              וואטסאפ
            </a>
          </li>
          <li>
            <a href={COMPANY.wazeLink} target="_blank" rel="noopener noreferrer" className="flex h-full flex-col items-center justify-center gap-1 text-sm font-bold text-fg">
              <span className="waze-badge h-8 w-8 rounded-full"><WazeIcon className="h-4 w-4" /></span>
              ניווט
            </a>
          </li>
        </ul>
      </nav>

      <a
        href={COMPANY.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="שליחת הודעת וואטסאפ"
        className="fixed bottom-6 left-6 z-40 hidden h-12 w-12 items-center justify-center rounded-full bg-[#0e7a3f] text-white shadow-lg transition-transform hover:scale-105 md:inline-flex"
      >
        <WhatsAppIcon className="h-6 w-6" />
      </a>

      <A11yLoader />
    </>
  );
}
