import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd } from '@/components/JsonLd';
import { ArticleView } from '@/components/sections/ArticleView';
import { ARTICLES } from '@/lib/articles';
import { EXPERTISE_ICONS } from '@/lib/constants';
import { articleSchema, pageMetadata } from '@/lib/seo';

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

async function load({ params }: Props) {
  const { slug } = await params;
  const article = ARTICLES.find((a) => a.slug === slug);
  const service = EXPERTISE_ICONS.find((p) => p.slug === article?.product);
  if (!article || !service) notFound();
  return { article, service };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { article, service } = await load(props);
  return pageMetadata({
    title: article.metaTitle,
    description: article.description,
    path: `/articles/${article.slug}`,
    image: service.bg,
    published: article.published,
  });
}

export default async function ArticlePage(props: Props) {
  const { article, service } = await load(props);
  return (
    <>
      <JsonLd data={articleSchema(article, service.bg)} />
      <ArticleView article={article} bg={service.bg} service={{ title: service.title, href: `/products/${service.slug}` }} />
    </>
  );
}
