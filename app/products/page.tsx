import type { Metadata } from 'next';
import Link from 'next/link';
import { ProductGrid } from '@/components/storefront-cards';
import { getProducts } from '@/lib/contentful';

export const metadata: Metadata = {
  title: 'All products',
  description: 'Explore the complete collection.',
};

export default async function ProductsIndexPage() {
  const products = await getProducts();
  return (
    <div className='listing-page'>
      <nav className='breadcrumb' aria-label='Breadcrumb'>
        <Link href='/'>Home</Link>
        <span aria-hidden='true'>/</span>
        <span aria-current='page'>Products</span>
      </nav>
      <section className='listing-intro'>
        <p className='eyebrow'>The full collection</p>
        <h1>Thoughtful things, for every day.</h1>
      </section>
      <ProductGrid products={products} />
    </div>
  );
}
