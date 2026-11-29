import { createClient } from 'contentful';
import type {
  Asset,
  EntriesQueries,
  Entry,
  EntrySkeletonType,
} from 'contentful';
import { cacheLife, cacheTag } from 'next/cache';
import { draftMode } from 'next/headers';
import type {
  TypeCategory,
  TypeEditorialSection,
  TypeHeroSection,
  TypeLandingPage,
  TypeProduct,
  TypeProductCollectionSection,
  TypeCategoryCollectionSection,
  TypePromoBannerSection,
  TypeSiteSettings,
} from '@/lib/types/contentful';

export type CFAsset = Asset<'WITHOUT_UNRESOLVABLE_LINKS'>;
export type CFEntry<T extends EntrySkeletonType> = Entry<
  T,
  'WITHOUT_UNRESOLVABLE_LINKS'
>;
export type PageSection =
  | CFEntry<TypeHeroSection>
  | CFEntry<TypeProductCollectionSection>
  | CFEntry<TypeCategoryCollectionSection>
  | CFEntry<TypeEditorialSection>
  | CFEntry<TypePromoBannerSection>;

const space = process.env.CONTENTFUL_SPACE_ID;
const environment = process.env.CONTENTFUL_ENVIRONMENT ?? 'master';

function clientFor(preview: boolean) {
  const accessToken = preview
    ? process.env.CONTENTFUL_PREVIEW_TOKEN
    : process.env.CONTENTFUL_DELIVERY_TOKEN;
  if (!space || !accessToken) {
    throw new Error(
      `Contentful ${preview ? 'preview' : 'delivery'} credentials are not configured.`,
    );
  }

  return createClient({
    space,
    environment,
    accessToken,
    ...(preview ? { host: 'preview.contentful.com' } : { timeout: 5000 }),
  }).withoutUnresolvableLinks;
}

function plain<T>(value: T, ancestors = new WeakSet<object>()): T {
  if (value === null || typeof value !== 'object') return value;
  const obj = value as object;
  if (ancestors.has(obj)) return undefined as T;
  ancestors.add(obj);
  const out = Array.isArray(value)
    ? value.map((v) => plain(v, ancestors))
    : Object.fromEntries(
        Object.entries(value as Record<string, unknown>).map(([key, nested]) => [
          key,
          plain(nested, ancestors),
        ]),
      );
  ancestors.delete(obj);
  return out as T;
}

type EntryPage<T extends EntrySkeletonType> = {
  items: CFEntry<T>[];
  total: number;
};
type EntryQuery<T extends EntrySkeletonType> = EntriesQueries<
  T,
  'WITHOUT_UNRESOLVABLE_LINKS'
>;

async function loadPage<T extends EntrySkeletonType>(
  preview: boolean,
  params: EntryQuery<T>,
): Promise<EntryPage<T>> {
  const response = await clientFor(preview).getEntries<T>(params);
  return plain({ items: response.items, total: response.total });
}

async function loadPublished<T extends EntrySkeletonType>(
  params: EntryQuery<T>,
): Promise<EntryPage<T>> {
  'use cache';
  cacheLife('hours');
  cacheTag('contentful');
  return loadPage<T>(false, params);
}

async function queryPage<T extends EntrySkeletonType>(
  key: string,
  params: EntryQuery<T>,
): Promise<EntryPage<T>> {
  const { isEnabled } = await draftMode();
  try {
    return isEnabled
      ? await loadPage<T>(true, params)
      : await loadPublished<T>(params);
  } catch (error) {
    console.error(`[contentful] query "${key}" failed`, error);
    throw error;
  }
}

async function queryAll<T extends EntrySkeletonType>(
  key: string,
  params: EntryQuery<T>,
): Promise<CFEntry<T>[]> {
  const items: CFEntry<T>[] = [];
  const limit = 1000;
  for (let skip = 0; ; ) {
    const page = await queryPage<T>(key, { ...params, limit, skip });
    items.push(...page.items);
    if (items.length >= page.total) return items;
    if (page.items.length === 0) {
      throw new Error(`[contentful] query "${key}" stopped before all entries were read.`);
    }
    skip += page.items.length;
  }
}

async function queryPublishedPage<T extends EntrySkeletonType>(
  params: EntryQuery<T>,
): Promise<EntryPage<T>> {
  try {
    return await loadPublished<T>(params);
  } catch (error) {
    console.error('[contentful] could not fetch published entries', error);
    throw error;
  }
}

export const getSiteSettings = async () => {
  const settings = await queryPage<TypeSiteSettings>('siteSettings', {
    content_type: 'siteSettings',
    include: 5,
    limit: 1,
  });
  return settings.items[0] ?? null;
};

export async function getHomePage() {
  const settings = await getSiteSettings();
  return settings?.fields.homePage ?? null;
}

export async function getProducts() {
  return queryAll<TypeProduct>('products', {
    content_type: 'product',
    include: 3,
    order: ['fields.title'],
  });
}

export async function getCategories() {
  return queryAll<TypeCategory>('categories', {
    content_type: 'category',
    include: 5,
    order: ['fields.name'],
  });
}

export async function getProduct(slug: string) {
  const products = await queryPage<TypeProduct>(`product:${slug}`, {
    content_type: 'product',
    'fields.slug': slug,
    include: 5,
    limit: 1,
  });
  return products.items[0] ?? null;
}

export async function getCategory(slug: string) {
  const categories = await queryPage<TypeCategory>(`category:${slug}`, {
    content_type: 'category',
    'fields.slug': slug,
    include: 5,
    limit: 1,
  });
  return categories.items[0] ?? null;
}

export async function getLandingPage(slug: string) {
  const pages = await queryPage<TypeLandingPage>(`landingPage:${slug}`, {
    content_type: 'landingPage',
    'fields.slug': slug,
    include: 5,
    limit: 1,
  });
  return pages.items[0] ?? null;
}

export async function getProductsForCategory(category: CFEntry<TypeCategory>) {
  const featured = (category.fields.featuredProducts ?? []).filter(
    (product): product is CFEntry<TypeProduct> => Boolean(product?.fields),
  );
  const products = await queryAll<TypeProduct>(
    `productsForCategory:${category.sys.id}`,
    {
      content_type: 'product',
      'fields.primaryCategory.sys.id': category.sys.id,
      include: 3,
      order: ['fields.title'],
    },
  );
  const featuredIds = new Set(featured.map((product) => product.sys.id));
  return [...featured, ...products.filter((product) => !featuredIds.has(product.sys.id))];
}

async function getSlugs<T extends EntrySkeletonType>(
  contentType: T['contentTypeId'],
  getSlug: (entry: CFEntry<T>) => string,
): Promise<string[]> {
  const slugs: string[] = [];
  const limit = 1000;
  for (let skip = 0; ; ) {
    const page = await queryPublishedPage<T>({
      content_type: contentType,
      limit,
      skip,
    });
    slugs.push(...page.items.map(getSlug));
    if (slugs.length >= page.total) return slugs;
    if (page.items.length === 0) {
      throw new Error(`[contentful] could not list all slugs for ${contentType}.`);
    }
    skip += page.items.length;
  }
}

export async function getAllSlugs(
  contentType: 'product' | 'category' | 'landingPage',
): Promise<string[]> {
  switch (contentType) {
    case 'product':
      return getSlugs<TypeProduct>('product', (entry) => entry.fields.slug);
    case 'category':
      return getSlugs<TypeCategory>('category', (entry) => entry.fields.slug);
    case 'landingPage':
      return getSlugs<TypeLandingPage>(
        'landingPage',
        (entry) => entry.fields.slug,
      );
  }
}
