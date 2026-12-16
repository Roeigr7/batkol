import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftIcon } from '@/components/ui/Icons';

type Service = { slug: string; src: string; alt: string; title: string; bg: string; description: string };

/** One card style for every service listing on the site (home, products, related). */
export function ServiceCard({
  p,
  className = '',
  sizes = '(min-width:1024px) 320px, (min-width:640px) 44vw, 82vw',
  headingLevel = 'h3',
  priority = false,
}: {
  p: Service;
  className?: string;
  sizes?: string;
  headingLevel?: 'h2' | 'h3';
  priority?: boolean;
}) {
  const H = headingLevel;
  return (
    <article className={`card group relative flex flex-col overflow-hidden transition-shadow hover:shadow-xl ${className}`}>
      <div className="relative aspect-[16/10] overflow-hidden bg-elev">
        <Image src={p.bg} alt={p.alt} fill sizes={sizes} priority={priority} className="object-cover transition-transform duration-500 group-hover:scale-105" />
        <span className="icon-tile absolute bottom-3 right-3 h-11 w-11 shadow-lg">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.src} alt="" width={24} height={24} className="h-6 w-6" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <H className="text-lg font-bold text-fg">
          <Link href={`/products/${p.slug}`} className="after:absolute after:inset-0">
            {p.title}
          </Link>
        </H>
        <p className="mt-2 line-clamp-3 text-[0.95rem] leading-relaxed text-muted">{p.description}</p>
        <span className="mt-auto flex items-center gap-1 pt-4 font-bold text-accent" aria-hidden="true">
          לפרטים
          <ArrowLeftIcon className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
        </span>
      </div>
    </article>
  );
}
