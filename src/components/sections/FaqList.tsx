import Link from 'next/link';

export interface FaqItem {
  q: string;
  a: string;
  link?: { text: string; url: string };
}

/** Expandable question list, shared by the home page, the service pages and the articles. */
export function FaqList({ items, isDark }: { items: readonly FaqItem[]; isDark: boolean }) {
  return (
    <div className="space-y-3">
      {items.map((f) => (
        <details
          key={f.q}
          className={`group rounded-2xl border transition-colors ${
            isDark
              ? 'bg-[#1f1f1f] border-white/10 open:border-[#d97e00]/40'
              : 'bg-[#fafafa] border-neutral-200 open:border-[#d97e00]/40 open:bg-white'
          }`}
        >
          <summary
            className={`flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden ${
              isDark ? 'text-white' : 'text-neutral-900'
            }`}
          >
            {f.q}
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#d97e00] to-[#bf1a22] text-white transition-transform duration-200 group-open:rotate-45"
              aria-hidden
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2.5}>
                <path d="M12 5v14M5 12h14" strokeLinecap="round" />
              </svg>
            </span>
          </summary>
          <p className={`px-6 pb-6 text-base leading-relaxed ${isDark ? 'text-neutral-300' : 'text-neutral-700'}`}>
            {f.a}
                {f.link && (
                  <Link
                    href={f.link.url}
                    className={`mt-3 block w-fit py-1 font-semibold underline underline-offset-4 ${isDark ? 'text-[#f5b24a]' : 'text-[#8a4f00]'}`}
                  >
                    {f.link.text}
                  </Link>
                )}
          </p>
        </details>
      ))}
    </div>
  );
}
