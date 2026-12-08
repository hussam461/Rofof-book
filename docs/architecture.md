# ROFOF BOOK Architecture

This document describes the current storefront architecture and its boundary with the planned Supabase data source. Keep it aligned with the implementation as database integration and the admin panel evolve.

## Overview

The application uses the Next.js App Router, React, and TypeScript. Route pages and server components read and prepare storefront data, then pass the required values to presentation components. Client components handle interactions that depend on browser state, such as the cart and wishlist.

Catalog data and storefront settings currently come from demo data in the repository. The Supabase catalog migration is stored under `/supabase/migrations` and has been applied to the development database, but not to production. The storefront application is not yet connected to either database.

## Source map

```text
src/
├── app/
│   ├── page.tsx                              # Homepage and storefront sections
│   ├── about/page.tsx                        # About page
│   ├── books/[slug]/page.tsx                 # Book or series details by public slug
│   ├── categories/[slug]/page.tsx            # Category or literary-genre products
│   ├── collections/page.tsx                  # Legacy redirect to /series
│   ├── collections/[slug]/page.tsx           # Editorial collection details and legacy redirects
│   ├── editorial-collections/page.tsx        # Editorial collection index
│   ├── series/page.tsx                       # Series index
│   ├── checkout/page.tsx                     # Checkout UI
│   ├── offers/page.tsx                       # Offers
│   ├── wishlist/page.tsx                     # Wishlist
│   ├── terms/page.tsx                        # Terms and conditions
│   ├── privacy/page.tsx                      # Privacy policy
│   ├── layout.tsx                            # Root layout and application providers
│   └── styles/                               # Storefront page and component styles
├── components/                               # Storefront and UI components
│   ├── catalog-link-card.tsx                 # Reusable category/collection navigation card
│   ├── catalog-products-page.tsx              # Shared category and collection product layout
│   ├── product-card.tsx                      # Shared product card
│   ├── store-header.tsx                      # Shared navigation, search, and cart controls
│   ├── storefront-shell.tsx                  # Shared announcement, header, and footer
│   └── store-provider.tsx                    # Client cart and wishlist state
└── lib/
    ├── books.ts                              # Aggregates the current book lists
    ├── demo-books.ts                         # Demo book data and category ids
    ├── literary-books.ts                     # Demo literary book data and category ids
    └── storefront/
        ├── categories.ts                     # Derives categories and their book membership
        ├── catalog.ts                        # Combines books and series as store products
        ├── editorial-collections.ts          # Derives editorial collections from home shelves
        ├── mock-content.ts                   # Demo homepage content and settings
        ├── mock-series.ts                    # Demo series data
        ├── navigation.ts                     # Prepares navigation links, including active state
        ├── product-sorting.ts                # Shared product sorting logic
        ├── repository.ts                     # Current storefront data access
        └── types.ts                          # Data contracts and types
```

Public catalog routes use explicit slugs, while `id` values remain internal identities for joins, cart state, and wishlist state. The database schema uses UUIDs for these identities. Product details are canonical at `/books/[slug]`.

## Storefront data flow

1. Server pages use `getStorefrontPageData()` from `src/lib/storefront/repository.ts` when they need homepage content, settings, series, and the product catalog. Product detail metadata and static parameters use `getStoreProductCatalog()` when only the catalog is needed.
2. The current implementation uses `demoRepository`: homepage content and settings come from `mock-content.ts`, books come from `src/lib/books.ts`, and series come from `mock-series.ts`.
3. `buildStoreCatalog()` combines books and series into `StoreProduct` items with separate `id` and `slug` fields plus a `productKind` discriminator. Book-to-taxonomy links use internal `categoryIds`; editorial collection membership is kept separate.
4. `categories.ts` derives book categories and literary genres from the homepage taxonomy data. `editorial-collections.ts` derives curated collections from homepage shelf definitions. Each model has its own lookup functions and route behavior.
5. `CatalogProductsPage` shares presentation for category and editorial-collection detail pages. `CatalogLinkCard` is reused by category and collection indexes.
6. `StorefrontShell` composes the shared announcement bar (optional), header, page content, and footer. Server pages pass prepared data to presentation components rather than coupling catalog content to each UI component.

The `StorefrontRepository` interface is defined, but only `demoRepository` is currently wired in. When a real data source is introduced, connect reads through the repository layer and review the data types and mappings there, rather than coupling presentation components directly to Supabase.

## Supabase boundary

- Supabase CLI configuration and migration files live in the repository-level `/supabase` directory because the database is shared project infrastructure, not storefront source code.
- The catalog migration defines products, hierarchical `categories`, `category_products`, non-hierarchical `editorial_collections`, `editorial_collection_products`, access policies, and cover storage.
- Category and editorial-collection slugs share the legacy `/collections/[slug]` namespace with series-product slugs, so the migration coordinates uniqueness across these types with shared transaction-level advisory locks. Book-product slugs use the separate `/books/[slug]` route namespace; product slugs remain unique within `products`.
- RLS allows public reads of published catalog rows and restricts writes to users in the administrator allowlist. The migration has been applied to development but not production. The storefront repository still reads demo data and is not connected to the development database.
- Before a future Data API connection, confirm that the `public` schema is exposed in the Supabase Data API settings. New public tables are not automatically exposed by default; schema exposure is separate from SQL grants and RLS ([Supabase changelog](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)).

## Client state and browser storage

`StoreProvider` in `src/components/store-provider.tsx` manages cart and wishlist state in the browser. The state is stored in `localStorage` under versioned keys and restored when the application starts. This is browser-local persistence; it does not provide user accounts or server synchronization.

`src/app/layout.tsx` provides the root document, RTL direction, and `StoreProvider`. Checkout is currently a demonstration: it validates and displays entered information in the browser but does not submit or persist an order.

## Current routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage and storefront sections |
| `/about` | About the store |
| `/books/[slug]` | Book or series details by public slug; legacy product-id URLs redirect to the canonical slug |
| `/categories/[slug]` | Category or literary-genre products |
| `/collections` | Legacy redirect to `/series` |
| `/collections/[slug]` | Editorial collection details; legacy category slugs redirect to `/categories/[slug]` |
| `/editorial-collections` | Editorial collection index |
| `/series` | Series index |
| `/checkout` | Checkout interface |
| `/offers` | Offers |
| `/wishlist` | Browser-local wishlist |
| `/terms` | Terms and conditions |
| `/privacy` | Privacy policy |

Legacy category and editorial-collection links resolve by their old identifiers and redirect to canonical slugs where needed. Legacy series-detail links under `/collections/[slug]` redirect to `/books/[slug]`. New category links use `/categories/[slug]`; shelf “view all” links use `/collections/[slug]` for editorial collection details. The old `/books/[id]` route shape remains supported as an id-to-slug redirect.

## Current scope boundaries

- Catalog data and storefront settings are demo data stored in the codebase.
- No database is currently connected to the storefront, and no content-management service or admin panel is implemented.
- Cart and wishlist data are stored locally in the browser; they are not centralized user records.
- This document describes the current implementation. Add database integration, schema, deployment, and admin-panel details as those areas are implemented and their decisions are confirmed.
