import Link from 'next/link';
import CFImage from '@/components/cf-image';
import type { CFAsset, CFEntry } from '@/lib/contentful';
import { hrefFor } from '@/lib/links';
import type { TypeCategory, TypeProduct } from '@/lib/types/contentful';

type ProductGridProps = {
  products: CFEntry<TypeProduct>[];
  emptyMessage?: string;
};

export function ProductGrid({
  products,
  emptyMessage = 'There are no products in this collection yet.',
}: ProductGridProps) {
  if (products.length === 0) {
    return <p className='collection-empty'>{emptyMessage}</p>;
  }
  return (
    <div className='collection-grid product-grid'>
      {products.map((product) => (
        <ProductCard key={product.sys.id} product={product} />
      ))}
    </div>
  );
}

function ProductCard({ product }: { product: CFEntry<TypeProduct> }) {
  const image = product.fields.gallery?.find(
    (asset): asset is CFAsset => Boolean(asset?.fields.file),
  );
  const href = hrefFor(product);
  if (!href) return null;

  return (
    <Link className='collection-card product-card' href={href}>
      <div className='collection-card-image product-card-image'>
        {image ? (
          <CFImage
            asset={image}
            fill
            sizes='(min-width: 1000px) 25vw, (min-width: 640px) 50vw, 100vw'
            alt={image.fields.description ?? product.fields.title}
          />
        ) : (
          <span aria-hidden='true'>{product.fields.title}</span>
        )}
      </div>
      <div className='collection-card-copy'>
        {product.fields.primaryCategory?.fields.name && (
          <p className='eyebrow'>{product.fields.primaryCategory.fields.name}</p>
        )}
        <h3>{product.fields.title}</h3>
        {product.fields.shortDescription && (
          <p>{product.fields.shortDescription}</p>
        )}
      </div>
    </Link>
  );
}

type CategoryGridProps = {
  categories: CFEntry<TypeCategory>[];
  emptyMessage?: string;
};

export function CategoryGrid({
  categories,
  emptyMessage = 'There are no categories to show yet.',
}: CategoryGridProps) {
  if (categories.length === 0) {
    return <p className='collection-empty'>{emptyMessage}</p>;
  }
  return (
    <div className='collection-grid category-grid'>
      {categories.map((category, index) => (
        <CategoryCard
          key={category.sys.id}
          category={category}
          index={index}
        />
      ))}
    </div>
  );
}

function CategoryCard({
  category,
  index,
}: {
  category: CFEntry<TypeCategory>;
  index: number;
}) {
  const href = hrefFor(category);
  if (!href) return null;

  return (
    <Link className='collection-card category-card' href={href}>
      <div className='collection-card-image category-card-image'>
        {category.fields.cardImage ? (
          <CFImage
            asset={category.fields.cardImage}
            fill
            sizes='(min-width: 900px) 33vw, (min-width: 640px) 50vw, 100vw'
            alt={category.fields.cardImage.fields.description ?? category.fields.name}
          />
        ) : (
          <span className='category-card-index' aria-hidden='true'>
            {String(index + 1).padStart(2, '0')}
          </span>
        )}
      </div>
      <div className='collection-card-copy'>
        <p className='eyebrow'>The collection</p>
        <h3>{category.fields.name}</h3>
      </div>
      <span className='collection-card-arrow' aria-hidden='true'>
        ↗
      </span>
    </Link>
  );
}
