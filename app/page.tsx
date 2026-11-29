import Link from 'next/link';
import CFImage from '@/components/cf-image';
import { CFEntry, getSiteSettings } from '@/lib/contentful';
import { navHref } from '@/lib/links';

const resolved = (items?: CFEntry[]) => (items ?? []).filter((item) => item?.fields);

export default async function Home() {
  const settings = await getSiteSettings();
  const fields = settings?.fields ?? {};
  const menuItems = resolved(fields.headerMenu?.fields.items);
  const destinations = menuItems
    .map((item) => ({ label: item.fields.label, href: navHref(item) }))
    .filter((item) => item.label && item.href !== '#');
  const brandName: string = fields.siteName ?? 'Store';

  return (
    <div className='storefront-home'>
      <section className='home-hero'>
        <div className='home-hero-copy'>
          <p className='eyebrow'>A considered collection</p>
          <h1>
            Good things,
            <br />
            for everyday.
          </h1>
          <p className='home-hero-description'>
            Thoughtful pieces, chosen to make the everyday feel a little more
            special.
          </p>
          {destinations[0] && (
            <Link className='button button-dark' href={destinations[0].href}>
              Explore {destinations[0].label}
              <span aria-hidden='true'>↗</span>
            </Link>
          )}
        </div>
        <div className='home-hero-art' aria-hidden='true'>
          {fields.heroImage ? (
            <CFImage
              asset={fields.heroImage}
              priority
              sizes='(min-width: 1024px) 42vw, 100vw'
              className='home-hero-image'
            />
          ) : (
            <>
              <div className='hero-art-sun' />
              <div className='hero-art-object'>
                <span>{brandName}</span>
              </div>
            </>
          )}
          <div className='hero-art-caption'>Made for the moments in between</div>
        </div>
        <div className='home-hero-index' aria-hidden='true'>
          01 / ALO EDIT
        </div>
      </section>

      {destinations.length > 0 && (
        <section className='home-discover' aria-labelledby='discover-heading'>
          <div className='section-heading'>
            <div>
              <p className='eyebrow'>Find your next favourite</p>
              <h2 id='discover-heading'>Explore the collection</h2>
            </div>
            <span className='section-note'>A little something for every day</span>
          </div>
          <div className='discover-links'>
            {destinations.map((destination, index) => (
              <Link
                className='discover-link'
                href={destination.href}
                key={`${destination.href}-${destination.label}`}
              >
                <span className='discover-number'>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span>{destination.label}</span>
                <span className='discover-arrow' aria-hidden='true'>
                  ↗
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
