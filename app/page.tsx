import ContentfulSections from '@/components/contentful-sections';
import { getHomePage, getSiteSettings } from '@/lib/contentful';

export default async function Home() {
  const [settings, homePage] = await Promise.all([
    getSiteSettings(),
    getHomePage(),
  ]);
  const sections = homePage?.fields.sections ?? [];
  const brandName = settings?.fields.siteName ?? 'Store';

  return (
    <div className='storefront-home'>
      {sections.length > 0 ? (
        <ContentfulSections sections={sections} brandName={brandName} />
      ) : (
        <section className='content-empty-state'>
          <p className='eyebrow'>{brandName}</p>
          <h1>Home page content is not available yet.</h1>
        </section>
      )}
    </div>
  );
}
