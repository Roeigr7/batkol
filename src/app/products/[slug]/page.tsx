import { SERVICE_CONTENT } from '@/lib/service-content';
import { ProductView } from './ProductView';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductView slug={slug} serviceContent={SERVICE_CONTENT[slug]} />;
}
