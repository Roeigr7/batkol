import { notFound } from 'next/navigation';
import { CATALOG } from '@/lib/catalog';
import { SERVICE_CONTENT } from '@/lib/service-content';
import { ProductView } from './ProductView';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = CATALOG.find((item) => item.slug === slug);
  if (!product) notFound();
  return <ProductView product={product} serviceContent={SERVICE_CONTENT[slug]} />;
}
