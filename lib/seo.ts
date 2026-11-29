import type { Metadata } from 'next';
import type { CFAsset } from './contentful';
import { assetUrl } from './assets';

type SEOFields = {
  seoTitle?: string;
  title?: string;
  name?: string;
  seoDescription?: string;
  shortDescription?: string;
  excerpt?: string;
  seoImage?: CFAsset;
  coverImage?: CFAsset;
  bannerImage?: CFAsset;
};

export function seoMetadata(f?: SEOFields | null): Metadata {
  if (!f) return {};
  const title = f.seoTitle ?? f.title ?? f.name;
  const description: string | undefined =
    f.seoDescription ?? f.shortDescription ?? f.excerpt;
  const image =
    assetUrl(f.seoImage) ?? assetUrl(f.coverImage) ?? assetUrl(f.bannerImage);
  return {
    title,
    description,
    openGraph: { title, description, images: image ? [image] : undefined },
  };
}
