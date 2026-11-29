# Contentful schema

`schema.json` contains the storefront content types in Contentful space-export format. It defines the content model only; it does not create entries, upload assets, configure locales, or change storefront rendering.

## Content model

| Content type | Purpose |
| --- | --- |
| `siteSettings` | One global entry for brand defaults, header/footer menus, home page reference, and announcement text. Retains the current `siteName`, `logo`, `heroImage`, `headerMenu`, `defaultSeoTitle`, and `defaultSeoDescription` field IDs. |
| `navigationMenu` | Ordered menu containing `navigationItem` entries. |
| `navigationItem` | Internal category/product/landing-page target or external URL, with optional child items. |
| `product` | Product copy, primary/additional categories, gallery, features, badges, specifications, related products, and SEO. Retains fields already consumed by the product route. |
| `category` | Category intro, optional parent, imagery, featured products, and SEO. Products use a required primary-category reference so the application can query a category's products without maintaining a second full product list. |
| `homePage` | Singleton home page with an ordered list of section entries. |
| `landingPage` | Slugged campaign/editorial page with ordered sections and SEO. |
| `heroSection`, `productCollectionSection`, `categoryCollectionSection`, `editorialSection`, `promoBannerSection` | Reusable content blocks allowed in home and landing-page section lists. |

### Authoring rules

- Create one published `siteSettings` and one published `homePage` entry per environment. Link `siteSettings.homePage` to the home page entry and assign menu references there.
- Keep menu depth to the three levels rendered by the existing header. For each `navigationItem`, use either `target` or `externalUrl`; Contentful field validations cannot enforce this either/or constraint.
- Assign each product exactly one `primaryCategory`; use `additionalCategories` for cross-listing. Category product grids should query by the product's `primaryCategory` reference, then optionally feature the ordered `featuredProducts` first.
- Keep page section ordering in the `sections` reference array. Create distinct section entries when a block is reused only if editors want its content to stay synchronized.
- Populate asset titles/descriptions with useful accessibility text. Fill explicit `imageAlt` fields when the image needs contextual alternative text.
- Contentful owns merchandising and editorial data, not inventory, checkout, cart state, or transactional pricing. Obtain those from the commerce system when one is connected.
- The schema uses non-localized fields to match the current English-only app. Configure locales in the Contentful space; do not treat the empty `locales` array as an instruction to remove or recreate a space's locale setup.

## Import workflow

1. Back up the target space/environment and review current content types. The existing app already depends on the `siteSettings`, `category`, and `product` IDs and several of their fields.
2. Test in a non-production environment first. Importing content types can update existing models and may require migration steps if the target already contains incompatible fields or published entries.
3. Use the Contentful CLI `space import` command with `contentful/schema.json` as its `--content-file`, passing the intended space, environment, and management token through the CLI's supported options/environment variables. Do not put management credentials in this repository.
4. Configure the target environment's locale separately. Import `seed-data.json` to create the linked demo singleton entries, or create and link your own content entries.
5. Regenerate TypeScript types from the checked-in model with `pnpm contentful:generate-types`. This reads `schema.json` locally and does not require Contentful credentials. The existing `pnpm generate:types` command remains available to generate types from a configured live space.

## Demo seed data

`seed-data.json` contains 21 linked sample entries using the `en-US` locale and stable `alo-demo-*` IDs. It includes a site settings entry, home page, header/footer menus, navigation items, two categories, four products, a campaign landing page, and one example of every reusable section. Optional image fields are intentionally empty, so the seed has no asset upload dependency. All sample copy and specifications are fictional.

Validate the schema and seed before importing:

```sh
pnpm contentful:validate-schema
pnpm contentful:validate-seed
```

Import the schema first, then the entries into a development/test environment where the default locale is exactly `en-US`:

```sh
contentful space import --space-id "$CONTENTFUL_SPACE_ID" --environment-id "$CONTENTFUL_ENVIRONMENT" --management-token "$CONTENTFUL_MANAGEMENT_TOKEN" --content-file contentful/schema.json
contentful space import --space-id "$CONTENTFUL_SPACE_ID" --environment-id "$CONTENTFUL_ENVIRONMENT" --management-token "$CONTENTFUL_MANAGEMENT_TOKEN" --content-file contentful/seed-data.json
```

Set those environment variables in your shell or use the CLI's supported configuration; never commit the management token. The seed uses fixed entry IDs, so importing it again updates/replaces those demo entries rather than creating a second set. Keep real content out of the target IDs and use a disposable environment for initial testing.

## Storefront integration

The Next.js App Router reads the published entries through `lib/contentful.ts` using the generated types in `lib/types/contentful/index.ts`. The integration keeps published reads in the existing Next.js Cache Components cache and uses the Contentful Preview API for request-time draft preview.

| Route | Contentful data |
| --- | --- |
| `/` | `siteSettings.homePage.sections`, rendered in the order selected in Contentful. |
| `/categories` | All published categories. |
| `/categories/[slug]` | Category details, featured products first, then products whose `primaryCategory` references the category. |
| `/products` | All published products. |
| `/products/[slug]` | Product copy, gallery, features, specifications, related products, and SEO fields. |
| `/pages/[slug]` | Campaign/editorial page and its ordered reusable sections. |

The header and footer use the menus referenced by `siteSettings`; navigation targets support categories, products, campaign pages, and external URLs. Optional assets are supported, so entries without uploaded images use storefront fallbacks. Contentful remains limited to merchandising and editorial data: prices, inventory, cart, and checkout belong to a commerce backend.
