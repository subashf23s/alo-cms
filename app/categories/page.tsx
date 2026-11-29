import type { Metadata } from 'next';
import Link from 'next/link';
import { CategoryGrid } from '@/components/storefront-cards';
import { getCategories } from '@/lib/contentful';

export const metadata: Metadata = {
  title: 'Categories',
  description: 'Browse all collections.',
};

export default async function CategoriesIndexPage() {
  const categories = await getCategories();
  return (
    <div className='listing-page'>
      <nav className='breadcrumb' aria-label='Breadcrumb'>
        <Link href='/'>Home</Link>
        <span aria-hidden='true'>/</span>
        <span aria-current='page'>Categories</span>
      </nav>
      <section className='listing-intro'>
        <p className='eyebrow'>Browse by collection</p>
        <h1>Find your kind of everyday.</h1>
      </section>
      <CategoryGrid categories={categories} />
    </div>
  );
}
