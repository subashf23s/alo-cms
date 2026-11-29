import CFImage from '@/components/cf-image';
import RichText from '@/components/rich-text';
import { ProductGrid } from '@/components/storefront-cards';
import {
  getAllSlugs,
  getCategory,
  getProductsForCategory,
} from '@/lib/contentful';
import { seoMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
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
function buildCategoryJsonLd(fields: {
  slug: string;
  name: string;
  seoDescription?: string;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const categoryUrl = `${baseUrl}/categories/${fields.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${categoryUrl}#webpage`,
    url: categoryUrl,
    name: fields.name,
    description: fields.seoDescription,
  };
}
async function CategoriesPageView({ params }: CategoriesPageProps) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const fields = category.fields;
  const products = await getProductsForCategory(category);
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
          {fields.bannerImage && (
            <>
              <CFImage
                asset={fields.bannerImage}
                fill
                sizes='100vw'
                alt=''
                className='category-banner-image'
              />
              <div className='category-image-scrim' aria-hidden='true' />
            </>
          )}
          <div className='category-intro-copy'>
            <p className='eyebrow'>The collection</p>
            <h1>{fields.name}</h1>
            <div className='category-copy'>
              <RichText document={fields.intro} />
            </div>
          </div>
          <span className='category-seal' aria-hidden='true'>
            ALO
            <br />
            EDIT
          </span>
        </section>
        <section className='category-products' aria-labelledby='category-products-heading'>
          <div className='section-heading'>
            <div>
              <p className='eyebrow'>Selected for you</p>
              <h2 id='category-products-heading'>In this collection</h2>
            </div>
            <span className='section-note'>{products.length} pieces</span>
          </div>
          <ProductGrid products={products} />
        </section>
      </article>
    </>
  );
}
