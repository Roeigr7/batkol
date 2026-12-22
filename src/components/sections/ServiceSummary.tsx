import type { ServiceContent } from '@/lib/service-content';
import { COMPANY } from '@/lib/constants';

interface Props {
  summary: ServiceContent['summary'];
  title: string;
  isDark: boolean;
}

/** Opening box of a service page: who it is for, what we do, and the next step. */
export function ServiceSummary({ summary, title, isDark }: Props) {
  return (
    <section
      aria-labelledby="summary-title"
      className={`mb-10 rounded-2xl border-2 border-[#d97e00] p-6 shadow-sm sm:p-8 ${isDark ? 'bg-[#252525]' : 'bg-white'}`}
    >
      <h2 id="summary-title" className={`mb-3 text-lg font-bold ${isDark ? 'text-[#f5b24a]' : 'text-[#a35f00]'}`}>בקצרה</h2>
      <ul className={`list-disc space-y-1.5 ps-6 text-lg leading-relaxed marker:text-[#d97e00] ${isDark ? 'text-white/90' : 'text-[#1a1a1a]'}`}>
        {summary.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className={`mt-4 text-lg font-semibold leading-relaxed ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>{summary.next}</p>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <a
          href={`${COMPANY.whatsapp}?text=${encodeURIComponent(`שלום, אשמח לפרטים על ${title}.`)}`}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center justify-center rounded-xl bg-[#1a7f4b] px-8 py-3 text-base font-bold text-white transition-colors hover:bg-[#146b3e]"
        >
          שלחו בוואטסאפ
        </a>
        <a
          href={`tel:${COMPANY.phoneInternational}`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#d97e00] to-[#bf1a22] px-8 py-3 text-base font-bold text-white transition-all hover:shadow-lg"
        >
          התקשרו: <span dir="ltr">{COMPANY.phone}</span>
        </a>
      </div>
    </section>
  );
}
