import { COMPANY } from '@/lib/constants';
import { WhatsAppIcon } from '@/components/ui/ContactIcons';

/** The round button. On phones it steps aside (`hiddenOnMobile`) while the bottom bar, which has WhatsApp too, is showing. */
export function WhatsAppButton({ hiddenOnMobile = false }: { hiddenOnMobile?: boolean }) {
  return (
    <a
      href={COMPANY.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      className={`fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-[calc(1rem+env(safe-area-inset-left))] w-11 h-11 md:bottom-6 md:left-[calc(1.5rem+env(safe-area-inset-left))] md:w-14 md:h-14 bg-green-500 hover:bg-green-600 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all cursor-pointer z-50 ${
        hiddenOnMobile ? 'max-md:invisible max-md:opacity-0' : ''
      }`}
      aria-label="צור קשר בוואטסאפ"
    >
      <WhatsAppIcon className="w-5 h-5 md:w-7 md:h-7 text-white" />
    </a>
  );
}
