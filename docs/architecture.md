# ROFOF BOOK Architecture

This document describes the currently implemented storefront architecture and the boundary between it and the planned Supabase data source. Update it as database integration and the admin panel are implemented.

## Overview

The application uses the Next.js App Router, React, and TypeScript. Route pages and server components read and prepare storefront data, then pass the required values to presentation components. Client components handle interactions that depend on browser state, such as the cart and wishlist.

At present, catalog data and storefront settings come from demo data in the repository. The initial Supabase catalog migration is authored under `/supabase/migrations`, but it has not yet been applied or connected to the application.

## Source map

```text
src/
├── app/
│   ├── page.tsx                    # Home page
│   ├── about/page.tsx              # About page
│   ├── books/[id]/page.tsx         # Book or series details by product id
│   ├── collections/page.tsx        # Book series and groups
│   ├── collections/[slug]/page.tsx # Category, literary genre, or book collection
│   ├── checkout/page.tsx           # Checkout UI
│   ├── offers/page.tsx             # Offers
│   ├── wishlist/page.tsx           # Wishlist
│   ├── terms/page.tsx              # Terms and conditions
│   ├── privacy/page.tsx            # Privacy policy
│   ├── layout.tsx                  # Root layout and application providers
│   └── styles/                     # Storefront page styles
├── components/                     # Storefront and UI components
│   ├── announcement-bar.tsx        # Optional storefront announcement
│   ├── product-card.tsx            # Shared product card
│   ├── store-header.tsx            # Shared navigation, search, and cart controls
│   ├── storefront-shell.tsx        # Shared announcement, header, and footer
│   └── store-provider.tsx          # Client cart and wishlist state
└── lib/
    ├── books.ts                    # Aggregates the current book lists
    ├── demo-books.ts               # Demo book data
    ├── literary-books.ts           # Demo literary book data
    └── storefront/
        ├── catalog.ts              # Combines books and series as store products
        ├── collections.ts          # Derives display collections from storefront data
        ├── mock-content.ts         # Demo homepage content and settings
        ├── mock-series.ts          # Demo series data
        ├── navigation.ts           # Prepares navigation links and active state
        ├── product-sorting.ts      # Shared product sorting logic
        ├── repository.ts           # Current storefront data access
        └── types.ts                # Data contracts and types
```

Dynamic routes use identifiers: collection pages require a value after `/collections/`, and product details require a value after `/books/`. The product id may refer to a book or a series.

## Storefront data flow

1. Server pages use `getStorefrontPageData()` from `src/lib/storefront/repository.ts` when they need homepage content, settings, series, and the product catalog. Product detail metadata and static parameters use `getStoreProductCatalog()` when only the catalog is needed.
2. The current implementation uses `demoRepository`: homepage content and settings come from `mock-content.ts`, books come from `src/lib/books.ts`, and series come from `mock-series.ts`.
3. `buildStoreCatalog()` combines books and series into `StoreProduct` items with a `productKind` discriminator. The shared `ProductCard` and cart use this product model.
4. `src/lib/storefront/types.ts` defines contracts such as `HomePageData`, `StoreBook`, `BookSeries`, `StoreProduct`, `StorefrontSettings`, and the `StorefrontRepository` interface. Storefront settings include the announcement bar, brand identity, and footer content.
5. `collections.ts` derives categories, literary genres, and shelf collections from homepage data. `navigation.ts` prepares navigation links, including their active state.
6. `StorefrontShell` composes the shared announcement bar (optional), header, page content, and footer. Server pages pass prepared data to presentation components rather than placing catalog data inside each UI component.

The `StorefrontRepository` interface is defined, but only `demoRepository` is currently wired in. When a real data source is introduced, connect reads through the repository layer and review the data types and mappings there, rather than coupling presentation components directly to the data source.

## Supabase boundary

- Supabase CLI configuration and migration files live in the repository-level `/supabase` directory because the database is shared project infrastructure, not storefront source code.
- The initial catalog migration defines products, manager-defined hierarchical catalog groups, product-group relationships, access policies, and cover storage.
- The migration is not yet applied to the development or production project, and the storefront still reads demo data. Apply and verify it in development before connecting the repository layer or deploying it to production.

## Client state and browser storage

`StoreProvider` in `src/components/store-provider.tsx` manages cart and wishlist state in the browser. The state is stored in `localStorage` under versioned keys and restored when the application starts. This is browser-local persistence; it does not provide user accounts or server synchronization.

`src/app/layout.tsx` provides the root document, RTL direction, and `StoreProvider`. Checkout is currently a demonstration: it validates and displays entered information in the browser but does not submit or persist an order.

## Current routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage and storefront sections |
| `/about` | About the store |
| `/books/[id]` | Book or series details by product identifier |
| `/collections` | Book series and groups |
| `/collections/[slug]` | Category, literary genre, or shelf collection by identifier |
| `/checkout` | Checkout interface |
| `/offers` | Offers |
| `/wishlist` | Browser-local wishlist |
| `/terms` | Terms and conditions |
| `/privacy` | Privacy policy |

## Current scope boundaries

- Catalog data and storefront settings are demo data stored in the codebase.
- No database is currently connected to the storefront, and no content-management service or admin panel is implemented.
- Cart and wishlist data are stored locally in the browser; they are not centralized user records.
- This document describes the current implementation. Add database schema, security, deployment, and admin-panel details when those areas are implemented and their decisions are confirmed.
