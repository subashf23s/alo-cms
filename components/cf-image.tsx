import { assetUrl } from '@/lib/assets';
import type { CFAsset } from '@/lib/contentful';
import Image from 'next/image';

type Props = {
  asset?: CFAsset | null;
  sizes?: string;
  priority?: boolean;
  fill?: boolean;
  className?: string;
  alt?: string;
};

export default function CFImage({
  asset,
  sizes = '100vw',
  priority = false,
  fill = false,
  className,
  alt,
}: Props) {
  const src = assetUrl(asset);
  if (!src || !asset) return null;
  const dims = asset.fields.file?.details?.image;
  const imageAlt = alt ?? asset.fields.description ?? asset.fields.title ?? '';
  if (fill) {
    return (
      <Image
        src={src}
        alt={imageAlt}
        fill
        sizes={sizes}
        priority={priority}
        className={className}
      />
    );
  }
  return (
    <Image
      src={src}
      alt={imageAlt}
      width={dims?.width ?? 1200}
      height={dims?.height ?? 800}
      sizes={sizes}
      priority={priority}
      className={className}
    />
  );
}
