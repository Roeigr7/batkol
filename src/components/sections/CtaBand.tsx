import Link from 'next/link';
import { COMPANY } from '@/lib/constants';
import { PhoneIcon, WhatsAppIcon, ArrowLeftIcon } from '@/components/ui/Icons';

/** Closing call to action used on inner pages. */
export function CtaBand({ title, text, waText }: { title: string; text: string; waText?: string }) {
  const wa = waText ? `${COMPANY.whatsapp}?text=${encodeURIComponent(waText)}` : COMPANY.whatsapp;
  return (
    <section className="tone-dark bg-bg py-14 sm:py-16">
      <div className="container-site">
        <div className="card flex flex-col gap-6 p-6 sm:p-10 xl:flex-row xl:items-center xl:justify-between">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-extrabold text-fg sm:text-3xl">{title}</h2>
            <p className="mt-2 text-lg text-muted">{text}</p>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            <a href={COMPANY.phoneHref} className="btn btn-primary">
              <PhoneIcon className="h-5 w-5" />
              <span dir="ltr">{COMPANY.phone}</span>
            </a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
              <WhatsAppIcon className="h-5 w-5" />
              וואטסאפ
            </a>
            <Link href="/#contact" className="btn btn-ghost">
              השארת פרטים
              <ArrowLeftIcon className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
