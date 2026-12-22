import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { CategoryView } from '@/components/sections/CategoryView';
import { AMPLIFICATION_CATEGORIES } from '@/lib/amplification-categories';
import { CATALOG } from '@/lib/catalog';
import { faqSchema } from '@/lib/faq-schema';
import { breadcrumbSchema, pageMetadata } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => AMPLIFICATION_CATEGORIES.map(({ slug }) => ({ category: slug }));

type Props = { params: Promise<{ category: string }> };

async function load({ params }: Props) {
  const { category } = await params;
  const page = AMPLIFICATION_CATEGORIES.find((c) => c.slug === category);
  if (!page) notFound();
  return page;
}

function catalogue(name: string) {
  const amplification = CATALOG.find((p) => p.slug === 'amplification');
  const found = amplification && 'categories' in amplification && amplification.categories.find((c) => c.name === name);
  if (!found) throw new Error(`Amplification category not in the catalogue: ${name}`);
  return found.subcategories.map((s) => ({ brand: s.brand, products: s.products.map((p) => p.name) }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await load(props);
  return pageMetadata({
    title: page.metaTitle,
    description: page.metaDescription,
    path: `/products/amplification/${page.slug}`,
    image: '/slides/amplifiers.jpg',
  });
}

export default async function AmplificationCategoryPage(props: Props) {
  const page = await load(props);
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { name: 'מוצרים', path: '/products' },
          { name: 'מערכות הגברה', path: '/products/amplification' },
          { name: page.title, path: `/products/amplification/${page.slug}` },
        ])}
      />
      <JsonLd data={faqSchema(`/products/amplification/${page.slug}`, page.faq)} />
      <CategoryView
        page={page}
        brands={catalogue(page.category)}
        others={AMPLIFICATION_CATEGORIES.filter((c) => c.slug !== page.slug).map(({ slug, title }) => ({ slug, title }))}
      />
    </>
  );
}
