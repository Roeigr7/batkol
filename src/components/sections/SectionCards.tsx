import Link from 'next/link';
import { RichText } from '@/components/ui/RichText';
import type { ServiceSection } from '@/lib/service-content';

/** Text sections in the same cards the service pages already use. */
export function SectionCards({ sections, isDark }: { sections: readonly ServiceSection[]; isDark: boolean }) {
  return (
    <div className="space-y-8">
      {sections.map((s) => (
        <section
          key={s.title}
          className={`rounded-2xl p-6 sm:p-8 shadow-sm border ${isDark ? 'bg-[#252525] border-white/10' : 'bg-white border-gray-100'}`}
        >
          <h2 className={`text-2xl font-bold mb-4 ${isDark ? 'text-white' : 'text-[#1a1a1a]'}`}>{s.title}</h2>
          <RichText text={s.text} className={isDark ? 'text-white/80' : 'text-[#333]'} />
          {s.links && (
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              {s.links.map((l) => (
                <Link
                  key={l.url}
                  href={l.url}
                  {...(l.url.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})}
                  className={`inline-block py-1 font-semibold underline underline-offset-4 ${isDark ? 'text-[#f5b24a]' : 'text-[#a35f00]'}`}
                >
                  {l.text}
                </Link>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
