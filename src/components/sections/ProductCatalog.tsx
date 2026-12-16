'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Item { readonly name: string; readonly type?: string }
interface Subcategory { readonly brand: string; readonly products: readonly Item[] }
export interface Category { readonly name: string; readonly products: readonly Item[]; readonly subcategories?: readonly Subcategory[] }
export interface CategoryGroup { readonly groupTitle: string; readonly categories: readonly Category[] }

const count = (c: Category) =>
  c.subcategories && c.subcategories.length > 0
    ? c.subcategories.reduce((s, sub) => s + sub.products.length, 0)
    : c.products.length;

/**
 * Equipment catalogue for systems with many product lines (amplification, PA gear).
 * Category chips scroll sideways on phones and wrap on desktop; tapping a product
 * name copies it so customers can paste it into WhatsApp.
 */
export function ProductCatalog({ groups, productTitle }: { groups: readonly CategoryGroup[]; productTitle: string }) {
  const all = groups.flatMap((g) => g.categories);
  const [active, setActive] = useState<string>(all[0]?.name ?? '');
  const [copied, setCopied] = useState<string | null>(null);
  const cat = all.find((c) => c.name === active);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      /* clipboard not available: nothing to do */
    }
  };

  const Chip = ({ c }: { c: Category }) => (
    <button
      type="button"
      onClick={() => setActive(c.name)}
      aria-pressed={active === c.name}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[0.95rem] font-medium transition-colors ${
        active === c.name ? 'border-transparent bg-[#a35200] text-white' : 'border-line bg-surface text-fg hover:border-accent'
      }`}
    >
      {c.name}
      {count(c) > 0 && (
        <span className={`rounded-full px-2 text-xs font-bold ${active === c.name ? 'bg-white/20' : 'bg-elev text-muted'}`}>{count(c)}</span>
      )}
    </button>
  );

  return (
    <div>
      <h2 className="text-2xl font-extrabold text-fg sm:text-3xl">קטלוג {productTitle}</h2>
      <p className="mt-2 text-muted">בחרו קטגוריה. לחיצה על שם מוצר מעתיקה אותו, כדי שתוכלו לשלוח לנו בוואטסאפ.</p>

      <div className="mt-6 space-y-5">
        {groups.map((g) => (
          <div key={g.groupTitle || 'all'}>
            {g.groupTitle && <h3 className="mb-3 font-bold text-accent">{g.groupTitle}</h3>}
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {g.categories.map((c) => <Chip key={c.name} c={c} />)}
            </div>
          </div>
        ))}
      </div>

      {cat && (
        <div className="mt-8 animate-fadeIn" key={cat.name} aria-live="polite">
          <h3 className="text-xl font-bold text-fg">
            {cat.name}
            <span className="ms-2 text-base font-normal text-muted">({count(cat)} מוצרים)</span>
          </h3>
          {count(cat) === 0 ? (
            <p className="card mt-4 p-6 text-muted">
              המוצרים בקטגוריה זו זמינים בהזמנה. <Link href="/#contact" className="font-bold text-accent underline">צרו קשר</Link> ונשלח פרטים.
            </p>
          ) : cat.subcategories && cat.subcategories.length > 0 ? (
            <div className="mt-4 space-y-8">
              {cat.subcategories.map((sub) => (
                <div key={sub.brand}>
                  <h4 className="mb-3 inline-flex rounded-lg bg-[#d97e00]/15 px-3 py-1 font-bold text-accent">{sub.brand}</h4>
                  <ItemsGrid items={sub.products} copied={copied} onCopy={copy} />
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-4"><ItemsGrid items={cat.products} copied={copied} onCopy={copy} /></div>
          )}
        </div>
      )}
    </div>
  );
}

function ItemsGrid({ items, copied, onCopy }: { items: readonly Item[]; copied: string | null; onCopy: (t: string) => void }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((it) => (
        <li key={it.name}>
          <button
            type="button"
            onClick={() => onCopy(it.name)}
            className="card relative h-full w-full p-4 text-right transition-colors hover:border-accent"
            aria-label={`${it.name}${it.type ? `, ${it.type}` : ''}. העתקת שם המוצר`}
          >
            <span className="block font-bold text-fg">{it.name}</span>
            {it.type && <span className="mt-1 block text-sm text-muted">{it.type}</span>}
            {copied === it.name && (
              <span className="absolute left-2 top-2 rounded-md bg-[#0e7a3f] px-2 py-0.5 text-xs font-bold text-white" role="status">
                הועתק
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
