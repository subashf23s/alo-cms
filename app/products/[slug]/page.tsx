import CFImage from '@/components/cf-image';
import RichText from '@/components/rich-text';
import { assetUrl } from '@/lib/assets';
import { ProductGrid } from '@/components/storefront-cards';
import {
  getAllSlugs,
  getProduct,
  type CFAsset,
  type CFEntry,
} from '@/lib/contentful';
import { seoMetadata } from '@/lib/seo';
import type { TypeProduct } from '@/lib/types/contentful';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

type ProductPageProps = Pick<PageProps<'/products/[slug]'>, 'params'>;

export async function generateStaticParams() {
  return (await getAllSlugs('product')).map((slug) => {
    return { slug };
  });
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  return seoMetadata((await getProduct(slug))?.fields);
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductPageSkeleton />}>
      <ProductPageView params={params} />
    </Suspense>
  );
}

function ProductPageSkeleton() {
  return <article>Loading</article>;
}

function buildProductJsonLd(fields: {
  slug: string;
  title: string;
  shortDescription?: string;
}) {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const productUrl = `${baseUrl}/products/${fields.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${productUrl}#webpage`,
    url: productUrl,
    name: fields.title,
    description: fields.shortDescription,
  };
}
async function ProductPageView({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const fields = product.fields;
  const jsonLd = buildProductJsonLd(fields);
  const gallery: CFAsset[] = (fields.gallery ?? []).filter(
    (asset): asset is CFAsset => Boolean(asset?.fields.file),
  );
  const images = gallery.filter((a) =>
    a.fields.file?.contentType?.startsWith('image/'),
  );
  const videos = gallery.filter((a) =>
    a.fields.file?.contentType?.startsWith('video/'),
  );
  const specs = Object.entries(
    (fields.specs ?? {}) as Record<string, unknown>,
  ).filter(([, value]) => value !== null && value !== undefined);
  const badges: string[] = fields.badges ?? [];
  const features: string[] = fields.features ?? [];
  const galleryItems = [...images, ...videos];
  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article className='product-page'>
        <nav className='breadcrumb' aria-label='Breadcrumb'>
          <Link href='/'>Home</Link>
          <span aria-hidden='true'>/</span>
          {fields.primaryCategory && (
            <>
              <Link
                href={`/categories/${fields.primaryCategory.fields.slug}`}
              >
                {fields.primaryCategory.fields.name}
              </Link>
              <span aria-hidden='true'>/</span>
            </>
          )}
          <span aria-current='page'>{fields.title}</span>
        </nav>
        <div className='product-layout'>
          <section className='product-gallery' aria-label='Product gallery'>
            {galleryItems.length > 0 ? (
              galleryItems.map((asset, index) => {
                const source = assetUrl(asset);
                if (!source) return null;
                return (
                  <div
                    key={`${source}-${index}`}
                    className='product-gallery-item'
                  >
                    {asset.fields.file?.contentType?.startsWith('video/') ? (
                      <video
                        controls
                        preload='metadata'
                        className='product-video'
                        aria-label={
                          asset.fields.title ?? `${fields.title} video`
                        }
                      >
                        <source
                          src={source}
                          type={asset.fields.file.contentType}
                        />
                      </video>
                    ) : (
                      <CFImage
                        asset={asset}
                        priority={index === 0}
                        sizes='(min-width: 1024px) 42vw, (min-width: 640px) 50vw, 100vw'
                        className='product-image'
                      />
                    )}
                  </div>
                );
              })
            ) : (
              <div className='product-image-empty'>
                <span>{fields.title}</span>
              </div>
            )}
          </section>
          <section className='product-details'>
            <p className='eyebrow'>Thoughtfully selected</p>
            <div className='product-badges'>
              {badges.map((badge) => (
                <span key={badge}>{badge}</span>
              ))}
            </div>
            <h1>{fields.title}</h1>
            {fields.shortDescription && (
              <p className='product-short-description'>
                {fields.shortDescription}
              </p>
            )}
            {features.length > 0 && (
              <ul className='product-features'>
                {features.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
            )}
            {specs.length > 0 && (
              <dl className='product-specs'>
                {specs.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {typeof value === 'object'
                        ? JSON.stringify(value)
                        : String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>
        </div>
        <section className='product-description'>
          <p className='eyebrow'>The details</p>
          <RichText document={fields.description} />
        </section>
        {(fields.relatedProducts?.length ?? 0) > 0 && (
          <section className='related-products' aria-labelledby='related-heading'>
            <div className='section-heading'>
              <div>
                <p className='eyebrow'>Pairs well with</p>
                <h2 id='related-heading'>More to explore</h2>
              </div>
            </div>
            <ProductGrid
              products={(fields.relatedProducts ?? []).filter(
                (related): related is CFEntry<TypeProduct> =>
                  Boolean(related?.fields),
              )}
            />
          </section>
        )}
      </article>
    </>
  );
}
