import Link from 'next/link';
import CFImage from '@/components/cf-image';
import type { CFEntry } from '@/lib/contentful';
import { navHref } from '@/lib/links';
import type { TypeNavigationItem, TypeSiteSettings } from '@/lib/types/contentful';

type Props = {
  settings: CFEntry<TypeSiteSettings> | null;
};

function resolved(
  items?: (CFEntry<TypeNavigationItem> | undefined)[],
): CFEntry<TypeNavigationItem>[] {
  return (items ?? []).filter(
    (item): item is CFEntry<TypeNavigationItem> => Boolean(item?.fields),
  );
}

export default function Header({ settings }: Props) {
  const fields = settings?.fields;
  const items = resolved(fields?.headerMenu?.fields.items).filter((item) =>
    navHref(item),
  );

  return (
    <>
      {fields?.announcementText && (
        <div className='store-announcement'>
          {fields.announcementUrl ? (
            <Link href={fields.announcementUrl}>{fields.announcementText}</Link>
          ) : (
            fields.announcementText
          )}
        </div>
      )}
      <header className='store-header'>
        <div className='store-header-inner'>
          <Link
            href='/'
            className='store-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#294c3c]'
            aria-label={fields?.siteName ?? 'Home'}
          >
            {fields?.logo ? (
              <CFImage
                asset={fields.logo}
                sizes='160px'
                className='store-logo'
                priority
              />
            ) : (
              <span>{fields?.siteName ?? 'Store'}</span>
            )}
          </Link>
          <nav className='store-nav' aria-label='Main navigation'>
            {items.map((item) => {
              const href = navHref(item);
              const children = resolved(item.fields.children).filter((child) =>
                navHref(child),
              );
              if (!href) return null;
              return (
                <div key={item.sys.id} className='store-nav-item group'>
                  <Link
                    href={href}
                    target={item.fields.openInNewTab ? '_blank' : undefined}
                    rel={item.fields.openInNewTab ? 'noopener noreferrer' : undefined}
                    className='store-nav-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294c3c]'
                  >
                    {item.fields.label}
                    {children.length > 0 && (
                      <span className='nav-caret' aria-hidden='true'>
                        +
                      </span>
                    )}
                  </Link>
                  {children.length > 0 && (
                    <div className='store-mega-menu'>
                      <div className='mega-menu-inner'>
                        <p className='eyebrow'>Browse the collection</p>
                        <div className='mega-menu-grid'>
                          {children.map((child) => {
                            const childHref = navHref(child);
                            if (!childHref) return null;
                            const grandChildren = resolved(
                              child.fields.children,
                            ).filter((grandChild) => navHref(grandChild));
                            return (
                              <div
                                key={child.sys.id}
                                className='mega-menu-column'
                              >
                                <Link
                                  href={childHref}
                                  target={
                                    child.fields.openInNewTab
                                      ? '_blank'
                                      : undefined
                                  }
                                  rel={
                                    child.fields.openInNewTab
                                      ? 'noopener noreferrer'
                                      : undefined
                                  }
                                  className='mega-menu-title focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294c3c]'
                                >
                                  {child.fields.label}
                                </Link>
                                {grandChildren.map((grandChild) => {
                                  const grandChildHref = navHref(grandChild);
                                  if (!grandChildHref) return null;
                                  return (
                                    <Link
                                      key={grandChild.sys.id}
                                      href={grandChildHref}
                                      target={
                                        grandChild.fields.openInNewTab
                                          ? '_blank'
                                          : undefined
                                      }
                                      rel={
                                        grandChild.fields.openInNewTab
                                          ? 'noopener noreferrer'
                                          : undefined
                                      }
                                      className='mega-menu-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294c3c]'
                                    >
                                      {grandChild.fields.label}
                                    </Link>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                  {children.length > 0 && (
                    <details className='mobile-menu-disclosure'>
                      <summary
                        aria-label={`Browse ${item.fields.label}`}
                        className='focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294c3c]'
                      >
                        +
                      </summary>
                      <div className='mobile-menu-panel'>
                        {children.map((child) => {
                          const childHref = navHref(child);
                          if (!childHref) return null;
                          return (
                            <div key={child.sys.id}>
                              <Link
                                href={childHref}
                                target={
                                  child.fields.openInNewTab
                                    ? '_blank'
                                    : undefined
                                }
                                rel={
                                  child.fields.openInNewTab
                                    ? 'noopener noreferrer'
                                    : undefined
                                }
                              >
                                {child.fields.label}
                              </Link>
                              {resolved(child.fields.children).map(
                                (grandChild) => {
                                  const grandChildHref = navHref(grandChild);
                                  return grandChildHref ? (
                                    <Link
                                      key={grandChild.sys.id}
                                      href={grandChildHref}
                                      target={
                                        grandChild.fields.openInNewTab
                                          ? '_blank'
                                          : undefined
                                      }
                                      rel={
                                        grandChild.fields.openInNewTab
                                          ? 'noopener noreferrer'
                                          : undefined
                                      }
                                    >
                                      {grandChild.fields.label}
                                    </Link>
                                  ) : null;
                                },
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </details>
                  )}
                </div>
              );
            })}
          </nav>
        </div>
      </header>
    </>
  );
}
