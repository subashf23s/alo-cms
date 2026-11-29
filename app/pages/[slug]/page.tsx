import ContentfulSections from '@/components/contentful-sections';
import { getAllSlugs, getLandingPage, getSiteSettings } from '@/lib/contentful';
import { seoMetadata } from '@/lib/seo';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

type CampaignPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return (await getAllSlugs('landingPage')).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CampaignPageProps): Promise<Metadata> {
  const { slug } = await params;
  return seoMetadata((await getLandingPage(slug))?.fields);
}

export default function CampaignPage({ params }: CampaignPageProps) {
  return (
    <Suspense fallback={<section className='content-loading'>Loading page…</section>}>
      <CampaignPageView params={params} />
    </Suspense>
  );
}

async function CampaignPageView({ params }: CampaignPageProps) {
  const { slug } = await params;
  const [page, settings] = await Promise.all([
    getLandingPage(slug),
    getSiteSettings(),
  ]);
  if (!page) notFound();

  const sections = page.fields.sections ?? [];
  const hasHero = sections.some(
    (section) => section?.sys.contentType.sys.id === 'heroSection',
  );
  return (
    <article className='landing-page'>
      <nav className='breadcrumb' aria-label='Breadcrumb'>
        <Link href='/'>Home</Link>
        <span aria-hidden='true'>/</span>
        <span aria-current='page'>{page.fields.title}</span>
      </nav>
      {!hasHero && (
        <header className='landing-intro'>
          <p className='eyebrow'>Stories and collections</p>
          <h1>{page.fields.title}</h1>
          {page.fields.excerpt && <p>{page.fields.excerpt}</p>}
        </header>
      )}
      <div className='landing-sections'>
        <ContentfulSections
          sections={sections}
          brandName={settings?.fields.siteName ?? 'Store'}
        />
      </div>
    </article>
  );
}
