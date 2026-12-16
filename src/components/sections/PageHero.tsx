import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';

type Crumb = { href?: string; label: string };

/** Hero for inner pages: breadcrumb, H1, lead, optional icon and background photo. */
export function PageHero({
  crumbs,
  title,
  lead,
  icon,
  image,
  children,
}: {
  crumbs: Crumb[];
  title: string;
  lead?: string;
  icon?: string;
  image?: string;
  children?: ReactNode;
}) {
  return (
    <section className="tone-dark relative overflow-hidden bg-bg pt-[var(--header-h)]">
      {image && (
        <>
          {/* Decorative photo only from md up: on phones it was the LCP element and added ~1s for a 30% opacity backdrop */}
          <Image src={image} alt="" fill sizes="100vw" className="hidden object-cover opacity-30 md:block" />
          <div aria-hidden="true" className="absolute inset-0 hidden bg-gradient-to-l from-bg via-bg/85 to-bg/40 md:block" />
        </>
      )}
      {(
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0${image ? ' md:hidden' : ''}`}
          style={{ background: 'radial-gradient(50rem 25rem at 85% 0%, rgba(217,126,0,0.16), transparent 60%)' }}
        />
      )}
      <div className="container-site relative py-10 sm:py-14 lg:py-16">
        <nav aria-label="פירורי לחם">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-muted">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href ? (
                  <Link href={c.href} className="hover:text-fg">{c.label}</Link>
                ) : (
                  <span aria-current="page" className="font-bold text-accent">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <div className="mt-6 flex items-start gap-4 sm:items-center">
          {icon && (
            <span className="icon-tile h-14 w-14 shrink-0 sm:h-16 sm:w-16">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={icon} alt="" width={32} height={32} className="h-8 w-8" />
            </span>
          )}
          <div>
            <h1 className="text-3xl font-extrabold leading-tight text-fg sm:text-4xl lg:text-5xl">{title}</h1>
            {lead && <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">{lead}</p>}
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}
