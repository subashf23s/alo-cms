/* Generated from contentful/schema.json. Do not edit by hand. */
import type { EntryFieldTypes, EntrySkeletonType } from 'contentful';

export type TypeSiteSettings = EntrySkeletonType<{
  "siteName": EntryFieldTypes.Symbol;
  "logo"?: EntryFieldTypes.AssetLink;
  "heroImage"?: EntryFieldTypes.AssetLink;
  "headerMenu"?: EntryFieldTypes.EntryLink<TypeNavigationMenu>;
  "footerMenu"?: EntryFieldTypes.EntryLink<TypeNavigationMenu>;
  "homePage"?: EntryFieldTypes.EntryLink<TypeHomePage>;
  "announcementText"?: EntryFieldTypes.Symbol;
  "announcementUrl"?: EntryFieldTypes.Symbol;
  "defaultSeoTitle"?: EntryFieldTypes.Symbol;
  "defaultSeoDescription"?: EntryFieldTypes.Text;
}, "siteSettings">;

export type TypeNavigationMenu = EntrySkeletonType<{
  "name": EntryFieldTypes.Symbol;
  "items"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeNavigationItem>>;
}, "navigationMenu">;

export type TypeNavigationItem = EntrySkeletonType<{
  "label": EntryFieldTypes.Symbol;
  "target"?: EntryFieldTypes.EntryLink<TypeCategory | TypeProduct | TypeLandingPage>;
  "externalUrl"?: EntryFieldTypes.Symbol;
  "children"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeNavigationItem>>;
  "openInNewTab"?: EntryFieldTypes.Boolean;
}, "navigationItem">;

export type TypeProduct = EntrySkeletonType<{
  "title": EntryFieldTypes.Symbol;
  "slug": EntryFieldTypes.Symbol;
  "shortDescription"?: EntryFieldTypes.Text;
  "description"?: EntryFieldTypes.RichText;
  "primaryCategory": EntryFieldTypes.EntryLink<TypeCategory>;
  "additionalCategories"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeCategory>>;
  "gallery"?: EntryFieldTypes.Array<EntryFieldTypes.AssetLink>;
  "features"?: EntryFieldTypes.Array<EntryFieldTypes.Symbol>;
  "badges"?: EntryFieldTypes.Array<EntryFieldTypes.Symbol>;
  "specs"?: EntryFieldTypes.Object;
  "relatedProducts"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeProduct>>;
  "seoTitle"?: EntryFieldTypes.Symbol;
  "seoDescription"?: EntryFieldTypes.Text;
  "seoImage"?: EntryFieldTypes.AssetLink;
}, "product">;

export type TypeCategory = EntrySkeletonType<{
  "name": EntryFieldTypes.Symbol;
  "slug": EntryFieldTypes.Symbol;
  "intro"?: EntryFieldTypes.RichText;
  "parentCategory"?: EntryFieldTypes.EntryLink<TypeCategory>;
  "cardImage"?: EntryFieldTypes.AssetLink;
  "bannerImage"?: EntryFieldTypes.AssetLink;
  "featuredProducts"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeProduct>>;
  "seoTitle"?: EntryFieldTypes.Symbol;
  "seoDescription"?: EntryFieldTypes.Text;
  "seoImage"?: EntryFieldTypes.AssetLink;
}, "category">;

export type TypeHomePage = EntrySkeletonType<{
  "title": EntryFieldTypes.Symbol;
  "sections"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeHeroSection | TypeProductCollectionSection | TypeCategoryCollectionSection | TypeEditorialSection | TypePromoBannerSection>>;
}, "homePage">;

export type TypeLandingPage = EntrySkeletonType<{
  "title": EntryFieldTypes.Symbol;
  "slug": EntryFieldTypes.Symbol;
  "excerpt"?: EntryFieldTypes.Text;
  "sections"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeHeroSection | TypeProductCollectionSection | TypeCategoryCollectionSection | TypeEditorialSection | TypePromoBannerSection>>;
  "seoTitle"?: EntryFieldTypes.Symbol;
  "seoDescription"?: EntryFieldTypes.Text;
  "seoImage"?: EntryFieldTypes.AssetLink;
}, "landingPage">;

export type TypeHeroSection = EntrySkeletonType<{
  "internalName": EntryFieldTypes.Symbol;
  "eyebrow"?: EntryFieldTypes.Symbol;
  "heading": EntryFieldTypes.Symbol;
  "body"?: EntryFieldTypes.Text;
  "image"?: EntryFieldTypes.AssetLink;
  "imageAlt"?: EntryFieldTypes.Symbol;
  "ctaLabel"?: EntryFieldTypes.Symbol;
  "ctaTarget"?: EntryFieldTypes.EntryLink<TypeCategory | TypeProduct | TypeLandingPage>;
  "ctaUrl"?: EntryFieldTypes.Symbol;
}, "heroSection">;

export type TypeProductCollectionSection = EntrySkeletonType<{
  "internalName": EntryFieldTypes.Symbol;
  "title": EntryFieldTypes.Symbol;
  "intro"?: EntryFieldTypes.Text;
  "products"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeProduct>>;
  "ctaLabel"?: EntryFieldTypes.Symbol;
  "ctaTarget"?: EntryFieldTypes.EntryLink<TypeCategory | TypeLandingPage>;
}, "productCollectionSection">;

export type TypeCategoryCollectionSection = EntrySkeletonType<{
  "internalName": EntryFieldTypes.Symbol;
  "title": EntryFieldTypes.Symbol;
  "intro"?: EntryFieldTypes.Text;
  "categories"?: EntryFieldTypes.Array<EntryFieldTypes.EntryLink<TypeCategory>>;
}, "categoryCollectionSection">;

export type TypeEditorialSection = EntrySkeletonType<{
  "internalName": EntryFieldTypes.Symbol;
  "title": EntryFieldTypes.Symbol;
  "body": EntryFieldTypes.RichText;
  "image"?: EntryFieldTypes.AssetLink;
  "imageAlt"?: EntryFieldTypes.Symbol;
}, "editorialSection">;

export type TypePromoBannerSection = EntrySkeletonType<{
  "internalName": EntryFieldTypes.Symbol;
  "title": EntryFieldTypes.Symbol;
  "body"?: EntryFieldTypes.Text;
  "image"?: EntryFieldTypes.AssetLink;
  "ctaLabel"?: EntryFieldTypes.Symbol;
  "ctaTarget"?: EntryFieldTypes.EntryLink<TypeCategory | TypeProduct | TypeLandingPage>;
  "ctaUrl"?: EntryFieldTypes.Symbol;
}, "promoBannerSection">;

export type ContentfulEntrySkeleton = TypeSiteSettings | TypeNavigationMenu | TypeNavigationItem | TypeProduct | TypeCategory | TypeHomePage | TypeLandingPage | TypeHeroSection | TypeProductCollectionSection | TypeCategoryCollectionSection | TypeEditorialSection | TypePromoBannerSection;
export type ContentfulContentTypeId = "siteSettings" | "navigationMenu" | "navigationItem" | "product" | "category" | "homePage" | "landingPage" | "heroSection" | "productCollectionSection" | "categoryCollectionSection" | "editorialSection" | "promoBannerSection";
