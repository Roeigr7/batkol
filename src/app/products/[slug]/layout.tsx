import type { Metadata } from 'next';
import { productMetadata, productSchema } from '@/lib/seo';

// Re-export generateStaticParams for static generation
// This ensures all product pages are pre-rendered at build time
export { generateStaticParams } from './generateStaticParams';

// Any slug not in generateStaticParams will 404 (100% static)
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return productMetadata(slug);
}

export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const schema = productSchema(slug);
  return (
    <>
      {schema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      )}
      {children}
    </>
  );
}
