import Link from 'next/link';
import type { CFEntry } from '@/lib/contentful';
import { navHref } from '@/lib/links';
import type { TypeNavigationItem, TypeSiteSettings } from '@/lib/types/contentful';

export default function Footer({
  settings,
}: {
  settings: CFEntry<TypeSiteSettings> | null;
}) {
  const fields = settings?.fields;
  const items = (fields?.footerMenu?.fields.items ?? []).filter(
    (item): item is CFEntry<TypeNavigationItem> =>
      Boolean(item?.fields && navHref(item)),
  );

  return (
    <footer className='store-footer'>
      <span>{fields?.siteName ?? 'Thoughtful things for everyday life.'}</span>
      {items.length > 0 && (
        <nav className='store-footer-nav' aria-label='Footer navigation'>
          {items.map((item) => {
            const href = navHref(item);
            return href ? (
              <Link
                key={item.sys.id}
                href={href}
                target={item.fields.openInNewTab ? '_blank' : undefined}
                rel={item.fields.openInNewTab ? 'noopener noreferrer' : undefined}
              >
                {item.fields.label}
              </Link>
            ) : null;
          })}
        </nav>
      )}
      <span>All rights reserved.</span>
    </footer>
  );
}
