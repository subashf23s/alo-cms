import { CFEntry } from '@/lib/contentful';
import Link from 'next/link';
import CFImage from './cf-image';
import { navHref } from '@/lib/links';

type Props = {
  settings: CFEntry | null;
};

const resolved = (items?: CFEntry[]) => (items ?? []).filter((i) => i?.fields);

export default function Header({ settings }: Props) {
  const fields = settings?.fields ?? {};
  const items = resolved(fields.headerMenu?.fields.items);
  return (
    <header className='store-header'>
      <div className='store-header-inner'>
        <Link
          href='/'
          className='store-brand focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#294c3c]'
          aria-label={fields.siteName ?? 'Home'}
        >
          {fields.logo ? (
            <CFImage
              asset={fields.logo}
              sizes='160px'
              className='store-logo'
              priority
            />
          ) : (
            <span>{fields.siteName ?? 'Store'}</span>
          )}
        </Link>
        <nav className='store-nav' aria-label='Main navigation'>
          {items.map((item) => {
            const children = resolved(item.fields.children);
            return (
              <div key={item.sys.id} className='store-nav-item group'>
                <Link
                  href={navHref(item)}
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
                  <div className='store-mega-menu invisible pointer-events-none opacity-0 transition duration-150 group-hover:visible group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:visible group-focus-within:pointer-events-auto group-focus-within:opacity-100'>
                    <div className='mega-menu-inner'>
                      <p className='eyebrow'>Browse the collection</p>
                      <div className='mega-menu-grid'>
                        {children.map((child) => {
                          const grandChildren = resolved(child.fields.children);
                          return (
                            <div key={child.sys.id} className='mega-menu-column'>
                              <Link
                                href={navHref(child)}
                                className='mega-menu-title focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294c3c]'
                              >
                                {child.fields.label}
                              </Link>
                              {grandChildren.map((grandChild) => (
                                <Link
                                  key={grandChild.sys.id}
                                  href={navHref(grandChild)}
                                  className='mega-menu-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#294c3c]'
                                >
                                  {grandChild.fields.label}
                                </Link>
                              ))}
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
                      {children.map((child) => (
                        <div key={child.sys.id}>
                          <Link href={navHref(child)}>{child.fields.label}</Link>
                          {resolved(child.fields.children).map((grandChild) => (
                            <Link
                              key={grandChild.sys.id}
                              href={navHref(grandChild)}
                            >
                              {grandChild.fields.label}
                            </Link>
                          ))}
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
