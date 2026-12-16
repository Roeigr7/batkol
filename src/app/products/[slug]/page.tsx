import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ActionBar } from '@/components/layout/ActionBar';
import { PageHero } from '@/components/sections/PageHero';
import { CtaBand } from '@/components/sections/CtaBand';
import { ServiceCard } from '@/components/sections/ServiceCard';
import { ProductCatalog, type Category, type CategoryGroup } from '@/components/sections/ProductCatalog';
import { COMPANY, EXPERTISE_ICONS } from '@/lib/constants';
import { PhoneIcon, WhatsAppIcon, ShieldIcon } from '@/components/ui/Icons';

type Section = {
  title?: string;
  subtitle?: string;
  text?: string;
  image?: string;
  images?: string[];
  imagesTitles?: string[];
  links?: Array<{ text: string; type: string; url: string }>;
  isPromo?: boolean;
};

function Paragraphs({ text }: { text: string }) {
  return (
    <div className="space-y-4 text-lg leading-relaxed text-muted">
      {text.split('\n\n').map((p, i) => (
        <p key={i} className="whitespace-pre-line">{p}</p>
      ))}
    </div>
  );
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = EXPERTISE_ICONS.find((p) => p.slug === slug);
  if (!product) notFound();

  const raw = product as unknown as {
    categories?: readonly Category[];
    categoryGroups?: readonly CategoryGroup[];
    contentSections?: Section[];
    contentText?: string;
    contentImage?: string;
    contentImageTitle?: string;
  };
  const groups: readonly CategoryGroup[] | null = raw.categoryGroups
    ? raw.categoryGroups
    : raw.categories
      ? [{ groupTitle: '', categories: raw.categories }]
      : null;

  const i = EXPERTISE_ICONS.findIndex((p) => p.slug === slug);
  const related = [1, 2, 3].map((k) => EXPERTISE_ICONS[(i + k) % EXPERTISE_ICONS.length]);
  const waText = `שלום, אשמח לקבל הצעת מחיר על ${product.title}.`;

  return (
    <>
      <a href="#main-content" className="skip-to-content">דילוג לתוכן הראשי</a>
      <Header />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <PageHero
          crumbs={[{ href: '/', label: 'דף הבית' }, { href: '/products', label: 'מערכות ומוצרים' }, { label: product.title }]}
          title={product.title}
          lead={`${product.subtitle}. ${product.description}`}
          icon={product.src}
          image={product.bg}
        >
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href={COMPANY.phoneHref} className="btn btn-primary">
              <PhoneIcon className="h-5 w-5" />
              <span dir="ltr">{COMPANY.phone}</span>
            </a>
            <a href={`${COMPANY.whatsapp}?text=${encodeURIComponent(waText)}`} target="_blank" rel="noopener noreferrer" className="btn btn-wa">
              <WhatsAppIcon className="h-5 w-5" />
              הצעת מחיר בוואטסאפ
            </a>
          </div>
          <p className="mt-6 flex items-center gap-2 text-muted">
            <ShieldIcon className="h-5 w-5 text-accent" />
            התקנה, תחזוקה ושירות בבאר שבע והדרום, מאז {COMPANY.foundedYear}
          </p>
        </PageHero>

        <section className="tone-light bg-bg py-12 sm:py-16">
          <div className="container-site">
            {groups ? (
              <ProductCatalog groups={groups} productTitle={product.title} />
            ) : raw.contentSections ? (
              <div className="space-y-6">
                {raw.contentSections.map((s, idx) => (
                  <article key={idx} className={`card overflow-hidden ${s.isPromo ? 'border-2 border-[#d97e00]' : ''}`}>
                    {s.isPromo && <p className="bg-[#a35200] py-2 text-center font-bold text-white">מבצע מיוחד</p>}
                    <div className={`grid gap-0 ${s.image ? 'lg:grid-cols-2' : ''}`}>
                      {(s.title || s.subtitle || s.text || s.links) && (
                        <div className="p-6 sm:p-8">
                          {s.title && <h2 className="text-2xl font-extrabold text-fg">{s.title}</h2>}
                          {s.subtitle && <p className={`mt-2 font-bold text-accent ${s.isPromo ? 'text-3xl' : 'text-lg'}`}>{s.subtitle}</p>}
                          {s.text && <div className="mt-4"><Paragraphs text={s.text} /></div>}
                          {s.links && s.links.length > 0 && (
                            <div className="mt-6 flex flex-wrap gap-3">
                              {s.links.map((l) => (
                                <a
                                  key={l.url}
                                  href={l.url}
                                  target={l.type === 'external' ? '_blank' : undefined}
                                  rel={l.type === 'external' ? 'noopener noreferrer' : undefined}
                                  className="btn btn-ghost"
                                >
                                  {l.text}
                                </a>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      {s.image && (
                        <div className="flex items-center justify-center bg-white p-6 sm:p-8">
                          <Image src={s.image} alt={s.title || product.title} width={560} height={400} sizes="(min-width:1024px) 560px, 92vw" className="h-auto max-h-[22rem] w-auto object-contain" />
                        </div>
                      )}
                    </div>
                    {s.images && s.images.length > 0 && (
                      <ul className="grid gap-4 border-t border-line p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-3">
                        {s.images.map((img, k) => (
                          <li key={img} className="text-center">
                            <div className="flex aspect-[4/3] items-center justify-center rounded-xl bg-white p-3">
                              <Image src={img} alt={s.imagesTitles?.[k] || `${s.title || product.title} ${k + 1}`} width={360} height={270} sizes="(min-width:1024px) 360px, 90vw" className="h-full w-auto object-contain" />
                            </div>
                            {s.imagesTitles?.[k] && <p className="mt-3 text-lg font-bold text-fg">{s.imagesTitles[k]}</p>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </article>
                ))}
              </div>
            ) : raw.contentText ? (
              <article className="card overflow-hidden">
                <div className={`grid ${raw.contentImage ? 'lg:grid-cols-2' : ''}`}>
                  <div className="p-6 sm:p-8">
                    <h2 className="text-2xl font-extrabold text-fg">{product.subtitle}</h2>
                    <div className="mt-4"><Paragraphs text={raw.contentText} /></div>
                  </div>
                  {raw.contentImage && (
                    <figure className="flex flex-col items-center justify-center bg-white p-6 sm:p-8">
                      <Image src={raw.contentImage} alt={raw.contentImageTitle || product.title} width={560} height={400} sizes="(min-width:1024px) 560px, 92vw" className="h-auto max-h-[22rem] w-auto object-contain" />
                      {raw.contentImageTitle && <figcaption className="mt-4 text-lg font-bold text-[#17130f]">{raw.contentImageTitle}</figcaption>}
                    </figure>
                  )}
                </div>
              </article>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {product.variants.map((v) => (
                  <li key={v.name} className="card p-5">
                    <h2 className="font-bold text-fg">{v.name}</h2>
                    <p className="mt-1 text-muted">{v.description}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <CtaBand
          title={`צריכים ${product.title}?`}
          text="ספרו לנו על המבנה ונחזור אליכם עם המלצה והצעת מחיר ללא עלות. התקנה, אחריות ותחזוקה על ידי הצוות שלנו."
          waText={waText}
        />

        <section aria-labelledby="related-title" className="tone-light bg-elev py-12 sm:py-16">
          <div className="container-site">
            <h2 id="related-title" className="text-2xl font-extrabold text-fg sm:text-3xl">מערכות נוספות שאנחנו מתקינים</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => <ServiceCard key={p.slug} p={p} />)}
            </div>
            <p className="mt-8">
              <Link href="/products" className="inline-flex min-h-11 items-center font-bold text-accent underline-offset-4 hover:underline">
                לכל המערכות והמוצרים
              </Link>
            </p>
          </div>
        </section>
      </main>
      <Footer />
      <ActionBar />
    </>
  );
}
