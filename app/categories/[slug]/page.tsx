import RichText from '@/components/rich-text';
import { getAllSlugs, getCategory } from '@/lib/contentful';
import { seoMetadata } from '@/lib/seo';
import { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

type CategoriesPageProps = Pick<PageProps<'/categories/[slug]'>, 'params'>;

export async function generateStaticParams() {
  return (await getAllSlugs('category')).map((slug) => {
    return { slug };
  });
}
export async function generateMetadata({
  params,
}: CategoriesPageProps): Promise<Metadata> {
  const { slug } = await params;
  return seoMetadata((await getCategory(slug))?.fields);
}

export default function CategoriesPage({ params }: CategoriesPageProps) {
  return (
    <Suspense fallback={<CategoriesPageSkeleton />}>
      <CategoriesPageView params={params} />
    </Suspense>
  );
}
function CategoriesPageSkeleton() {
  return <section>Loading...</section>;
}
function buildCategoryJsonLd(fields: Record<string, string>) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const categoryUrl = `${baseUrl}/categories/${fields.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${categoryUrl}#webpage`,
    url: categoryUrl,
    name: fields.title,
    description: fields.description,
  };
}
async function CategoriesPageView({ params }: CategoriesPageProps) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const fields = category.fields;
  const jsonLd = buildCategoryJsonLd(fields);
  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className='category-page'>
        <nav className='breadcrumb' aria-label='Breadcrumb'>
          <Link href='/'>Home</Link>
          <span aria-hidden='true'>/</span>
          <span aria-current='page'>{fields.name}</span>
        </nav>
        <section className='category-intro'>
          <p className='eyebrow'>The collection</p>
          <h1>{fields.name}</h1>
          <div className='category-copy'>
            <RichText document={fields.intro} />
          </div>
          <span className='category-seal' aria-hidden='true'>
            ALO
            <br />
            EDIT
          </span>
        </section>
      </article>
    </>
  );
}
