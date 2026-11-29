import type { CFEntry } from './contentful';
import type { TypeCategory, TypeLandingPage, TypeNavigationItem, TypeProduct } from '@/lib/types/contentful';

type RoutableEntry = CFEntry<TypeCategory | TypeProduct | TypeLandingPage>;

export function hrefFor(entry?: RoutableEntry | null): string | null {
  const slug = entry?.fields.slug;
  if (!entry || !slug) return null;
  switch (entry.sys.contentType?.sys.id) {
    case 'category':
      return `/categories/${slug}`;
    case 'product':
      return `/products/${slug}`;
    case 'landingPage':
      return `/pages/${slug}`;
    default:
      return null;
  }
}

export function navHref(item: CFEntry<TypeNavigationItem>): string | null {
  return item.fields.externalUrl || hrefFor(item.fields.target);
}
