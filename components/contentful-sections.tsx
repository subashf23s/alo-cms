import Link from 'next/link';
import CFImage from '@/components/cf-image';
import RichText from '@/components/rich-text';
import type { CFEntry, PageSection } from '@/lib/contentful';
import { hrefFor } from '@/lib/links';
import type {
  TypeCategory,
  TypeCategoryCollectionSection,
  TypeEditorialSection,
  TypeHeroSection,
  TypeHomePage,
  TypeProduct,
  TypeProductCollectionSection,
  TypePromoBannerSection,
} from '@/lib/types/contentful';
import { CategoryGrid, ProductGrid } from './storefront-cards';

type Props = {
  sections: NonNullable<CFEntry<TypeHomePage>['fields']['sections']>;
  brandName: string;
};

export default function ContentfulSections({ sections, brandName }: Props) {
  const resolvedSections = sections.filter(
    (section): section is PageSection => Boolean(section?.fields),
  );
  return (
    <div className='contentful-page-sections'>
      {resolvedSections.map((section) => (
        <Section key={section.sys.id} section={section} brandName={brandName} />
      ))}
    </div>
  );
}

function Section({
  section,
  brandName,
}: {
  section: PageSection;
  brandName: string;
}) {
  if (isHeroSection(section)) {
    const { fields } = section;
    const href = fields.ctaUrl || hrefFor(fields.ctaTarget);
    return (
      <section className='home-hero'>
        <div className='home-hero-copy'>
          {fields.eyebrow && <p className='eyebrow'>{fields.eyebrow}</p>}
          <h1>{fields.heading}</h1>
          {fields.body && (
            <p className='home-hero-description'>{fields.body}</p>
          )}
          {href && fields.ctaLabel && (
            <Link className='button button-dark' href={href}>
              {fields.ctaLabel}
              <span aria-hidden='true'>↗</span>
            </Link>
          )}
        </div>
        <div className='home-hero-art'>
          {fields.image ? (
            <CFImage
              asset={fields.image}
              fill
              priority
              sizes='(min-width: 1024px) 42vw, 100vw'
              alt={fields.imageAlt ?? fields.heading}
              className='home-hero-image'
            />
          ) : (
            <div className='hero-art-fallback' aria-hidden='true'>
              <div className='hero-art-sun' />
              <div className='hero-art-object'>
                <span>{brandName}</span>
              </div>
            </div>
          )}
          <div className='hero-art-caption'>
            Made for the moments in between
          </div>
        </div>
        <div className='home-hero-index' aria-hidden='true'>
          01 / {brandName.toUpperCase()}
        </div>
      </section>
    );
  }
  if (isProductCollectionSection(section)) {
    const { fields } = section;
    const products = (fields.products ?? []).filter(
      (product): product is CFEntry<TypeProduct> => Boolean(product?.fields),
    );
    const href = hrefFor(fields.ctaTarget);
    return (
      <section className='contentful-section product-collection-section'>
        <SectionHeading title={fields.title} intro={fields.intro} />
        <ProductGrid products={products} />
        {href && fields.ctaLabel && (
          <Link className='text-link' href={href}>
            {fields.ctaLabel} <span aria-hidden='true'>↗</span>
          </Link>
        )}
      </section>
    );
  }
  if (isCategoryCollectionSection(section)) {
    const { fields } = section;
    const categories = (fields.categories ?? []).filter(
      (category): category is CFEntry<TypeCategory> =>
        Boolean(category?.fields),
    );
    return (
      <section className='contentful-section category-collection-section'>
        <SectionHeading title={fields.title} intro={fields.intro} />
        <CategoryGrid categories={categories} />
      </section>
    );
  }
  if (isEditorialSection(section)) {
    const { fields } = section;
    return (
      <section className='contentful-section editorial-section'>
        {fields.image && (
          <div className='editorial-image'>
            <CFImage
              asset={fields.image}
              fill
              sizes='(min-width: 900px) 48vw, 100vw'
              alt={fields.imageAlt ?? fields.title}
            />
          </div>
        )}
        <div className='editorial-copy'>
          <p className='eyebrow'>A note from the studio</p>
          <h2>{fields.title}</h2>
          <RichText document={fields.body} />
        </div>
      </section>
    );
  }
  if (isPromoBannerSection(section)) {
    const { fields } = section;
    const href = fields.ctaUrl || hrefFor(fields.ctaTarget);
    return (
      <section className='contentful-section promo-section'>
        {fields.image && (
          <div className='promo-image'>
            <CFImage
              asset={fields.image}
              fill
              sizes='(min-width: 900px) 40vw, 100vw'
              alt=''
            />
          </div>
        )}
        <div className='promo-copy'>
          <p className='eyebrow'>A little something extra</p>
          <h2>{fields.title}</h2>
          {fields.body && <p>{fields.body}</p>}
          {href && fields.ctaLabel && (
            <Link className='button button-light' href={href}>
              {fields.ctaLabel}
              <span aria-hidden='true'>↗</span>
            </Link>
          )}
        </div>
      </section>
    );
  }
  return null;
}

function isHeroSection(
  section: PageSection,
): section is CFEntry<TypeHeroSection> {
  return section.sys.contentType.sys.id === 'heroSection';
}

function isProductCollectionSection(
  section: PageSection,
): section is CFEntry<TypeProductCollectionSection> {
  return section.sys.contentType.sys.id === 'productCollectionSection';
}

function isCategoryCollectionSection(
  section: PageSection,
): section is CFEntry<TypeCategoryCollectionSection> {
  return section.sys.contentType.sys.id === 'categoryCollectionSection';
}

function isEditorialSection(
  section: PageSection,
): section is CFEntry<TypeEditorialSection> {
  return section.sys.contentType.sys.id === 'editorialSection';
}

function isPromoBannerSection(
  section: PageSection,
): section is CFEntry<TypePromoBannerSection> {
  return section.sys.contentType.sys.id === 'promoBannerSection';
}

function SectionHeading({
  title,
  intro,
}: {
  title: string;
  intro?: string;
}) {
  return (
    <div className='section-heading'>
      <div>
        <p className='eyebrow'>Find your next favourite</p>
        <h2>{title}</h2>
      </div>
      {intro && <p className='section-note'>{intro}</p>}
    </div>
  );
}
