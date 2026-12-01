# ROFOF BOOK Architecture

This document describes the **currently implemented** architecture in the `storefront` directory. It is not a finalized database or admin-panel design; update it when those parts are implemented and their decisions are confirmed.

## Overview

The application uses the Next.js App Router, React, and TypeScript. Route pages and server components read and prepare storefront data, then pass the required values to presentation components. Client components handle interactions that depend on browser state, such as the cart and wishlist.

At present, catalog data and storefront settings come from demo data in the repository. There is no implemented connection to a database or a backend API for managing products.

## Source map

```text
src/
├── app/
│   ├── page.tsx                    # Home page
│   ├── books/[id]/page.tsx         # Book details
│   ├── collections/[slug]/page.tsx # Category, literary genre, or book collection
│   ├── checkout/page.tsx           # Checkout UI
│   ├── wishlist/page.tsx           # Wishlist
│   ├── terms/page.tsx              # Terms and conditions
│   ├── privacy/page.tsx            # Privacy policy
│   ├── layout.tsx                  # Root layout and application providers
│   └── styles/                     # Storefront page styles
├── components/                     # Storefront and UI components
│   ├── book-badge.tsx              # Optional per-book badge
│   ├── book-price.tsx              # Shared current and comparison price
│   └── store-provider.tsx          # Client cart and wishlist state
└── lib/
    ├── books.ts                    # Aggregates the current book lists
    ├── demo-books.ts               # Demo book data
    ├── literary-books.ts           # Demo literary book data
    └── storefront/
        ├── collections.ts          # Derives display collections from storefront data
        ├── mock-content.ts         # Demo homepage content and settings
        ├── repository.ts            # Current storefront data access
        └── types.ts                 # Data contracts and types
```

Dynamic routes use identifiers: a collection page requires a value after `/collections/`, and a book page requires a value after `/books/`.

## Storefront data flow

1. Server pages call `getHomePageData()` and `getStorefrontSettings()` from `src/lib/storefront/repository.ts` when needed.
2. The current implementation uses `demoRepository`: homepage content and settings come from `mock-content.ts`, while the book list comes from `src/lib/books.ts`, which combines `demo-books.ts` and `literary-books.ts`.
3. `src/lib/storefront/types.ts` defines shared contracts such as `HomePageData`, `StoreBook`, `StorefrontSettings`, and the `StorefrontRepository` interface.
4. `collections.ts` derives categories, literary genres, and shelf collections from homepage data. Collection pages use this logic to resolve the requested route.
5. Server pages pass data to presentation components in `src/components/` rather than placing catalog data inside each UI component.

The `StorefrontRepository` interface is defined, but only `demoRepository` is currently wired in. When a real data source is introduced, connect reads through the repository layer and review the data types and mappings there, rather than coupling presentation components directly to the data source.

## Client state and browser storage

`StoreProvider` in `src/components/store-provider.tsx` manages cart and wishlist state in the browser. The state is stored in `localStorage` under versioned keys and restored when the application starts. This is browser-local persistence; it does not provide user accounts or server synchronization.

`src/app/layout.tsx` provides the root document, RTL direction, and `StoreProvider`. Storefront pages include the shared header and footer components in their page structure where needed.

## Current routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage and storefront sections |
| `/books/[id]` | Book details by identifier |
| `/collections/[slug]` | Category, literary genre, or shelf collection by identifier |
| `/checkout` | Checkout interface |
| `/wishlist` | Browser-local wishlist |
| `/terms` | Terms and conditions |
| `/privacy` | Privacy policy |

## Current scope boundaries

- Catalog data and storefront settings are demo data stored in the codebase.
- No database, content-management service, or admin panel is currently connected.
- Cart and wishlist data are stored locally in the browser; they are not centralized user records.
- This document describes the current implementation. Add database schema, security, deployment, and admin-panel details when those areas are implemented and their decisions are confirmed.
