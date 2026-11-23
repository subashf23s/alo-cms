import CFImage from '@/components/cf-image';
import RichText from '@/components/rich-text';
import { CFAsset, getAllSlugs, getProduct } from '@/lib/contentful';
import { seoMetadata } from '@/lib/seo';
import { Metadata } from 'next';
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

function buildProductJsonLd(fields: Record<string, string>) {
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
    (a: CFAsset) => a.fields.file,
  );
  const images = gallery.filter((a) =>
    a.fields.file?.contentType?.startsWith('image/'),
  );
  const videos = gallery.filter((a) =>
    a.fields.file?.contentType?.startsWith('video/'),
  );
  const specs = Object.entries((fields.specs ?? {}) as Record<string, unknown>);
  const badges: string[] = fields.badges ?? [];
  const features: string[] = fields.features ?? [];
  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article>
        <h1>{slug}</h1>
        {/* <pre>{JSON.stringify(fields)}</pre> */}
        {/* Product Layout */}
        <div className='grid grid-cols-3 gap-4 border-b border-b-gray-500 pb-10 mb-10'>
          {/* Gallery */}
          <div className='col-span-2 grid grid-cols-2 gap-4'>
            {images.map((a, i) => (
              <div key={i} className='relative aspect-square'>
                <CFImage
                  key={i}
                  asset={a}
                  // fill
                  priority={i < 2}
                  sizes='(min-width: 900px) 12vw, 25vw'
                  className='object-cover'
                />
              </div>
            ))}
          </div>
          {/* Product Info */}
          <div className=''>
            <div className='flex items-center gap-4 flex-wrap'>
              {badges.map((b) => (
                <span key={b} className='uppercase'>
                  {b}
                </span>
              ))}
            </div>
            <h1 className='text-2xl font-semibold'>{fields.title}</h1>
            {fields.shortDescription && (
              <p className='text-base text-gray-800'>
                {fields.shortDescription}
              </p>
            )}
            {features.length > 0 && (
              <ul className='list-disc ml-6 py-4 text-gray-700 text-sm'>
                {features.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <RichText document={fields.description} />
      </article>
    </>
  );
}
