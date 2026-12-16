# ROFOF BOOK Architecture

This document describes the current storefront architecture and its boundary with Supabase. Keep it aligned with the implementation as database integration and the admin panel evolve.

## Overview

The application uses the Next.js App Router, React, and TypeScript. Route pages and server components read and prepare storefront data, then pass the required values to presentation components. Client components handle interactions that depend on browser state, such as the cart and wishlist.

Homepage hero content and storefront settings currently come from demo data in the repository and stay fixed above the configurable content. When Supabase public environment variables are configured, published products, the category hierarchy, editorial collections, and the ordered homepage sections are read from the database. The local follow-up migration adds every root category and image-backed editorial collection to the order automatically, while administrators can only reorder those entries after the hero. Root categories with children show circular child-category links; root categories without children show a product shelf when they have published products. Consecutive sections of the same visual type share their current grouped layout. The demo category heading, genres, and shelves remain the homepage fallback when no published database categories exist. Demo categories and editorial collections remain available in their catalog routes until their respective database tables contain published rows. The base homepage-order migration is applied to development; its automatic-sync follow-up is still local.

## Source map

```text
src/
├── app/
│   ├── page.tsx                              # Homepage and storefront sections
│   ├── about/page.tsx                        # About page
│   ├── admin/(auth)/login/page.tsx            # Supabase Auth administrator sign-in
│   ├── admin/(dashboard)/page.tsx              # Protected admin dashboard
│   ├── admin/(dashboard)/products/             # Product list, create, edit, and category assignment
│   ├── admin/(dashboard)/categories/           # Category hierarchy, create, edit, and image upload
│   ├── admin/(dashboard)/collections/          # Editorial collection management and ordered product membership
│   ├── admin/(dashboard)/homepage/             # View and reorder homepage content sections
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
├── proxy.ts                                  # Supabase Auth cookie refresh for /admin
├── components/                               # Storefront and UI components
│   ├── catalog-link-card.tsx                 # Reusable category/collection navigation card
│   ├── catalog-products-page.tsx              # Shared category and collection product layout
│   ├── featured-editorial-collections.tsx    # Image-only homepage links for image-backed collections
│   ├── category-groups.tsx                   # Grouped root categories and child-category links
│   ├── product-card.tsx                      # Shared product card
│   ├── store-header.tsx                      # Shared navigation, search, and cart controls
│   ├── storefront-shell.tsx                  # Shared announcement, header, and footer
│   └── store-provider.tsx                    # Client cart and wishlist state
└── lib/
    ├── books.ts                              # Aggregates the current book lists
    ├── demo-books.ts                         # Demo book data and category ids
    ├── literary-books.ts                     # Demo literary book data and category ids
    ├── supabase/
    │   ├── database.types.ts                 # Generated types for the development schema
    │   ├── admin-auth.ts                     # Server-side administrator authorization
    │   ├── admin-homepage-sections.ts           # Authenticated homepage section queries
    │   ├── admin-products.ts                  # Authenticated product-management queries
    │   ├── admin-categories.ts                # Authenticated category-management queries
    │   ├── admin-editorial-collections.ts      # Authenticated collection and product-picker queries
    │   ├── upload-validation.ts               # Shared server-side image validation
    │   ├── storage-cleanup.ts                 # Deletes unreferenced shared image objects safely
    │   ├── auth-server.ts                    # Cookie-aware Supabase Auth client
    │   ├── server.ts                         # Server-only public Supabase client
    │   ├── storefront-categories.ts           # Published category hierarchy and product links
    │   ├── storefront-editorial-collections.ts # Published collections and product assignments
    │   ├── storefront-homepage-sections.ts      # Published homepage section order
    │   ├── storefront-products.ts            # Published product query and StoreProduct mapping
    │   └── update-auth-session.ts            # Refreshes Supabase Auth cookies in Next Proxy
    └── storefront/
        ├── categories.ts                     # Derives categories and their product membership
        ├── category-tree.ts                  # Shared hierarchy traversal for admin screens
        ├── catalog.ts                        # Combines books and series as store products
        ├── editorial-collections.ts          # Derives editorial collections from home shelves
        ├── homepage-layout.ts                # Builds ordered presentation blocks from homepage sections
        ├── mock-content.ts                   # Demo homepage content and settings
        ├── mock-series.ts                    # Demo series data
        ├── navigation.ts                     # Prepares navigation links, including active state
        ├── product-sorting.ts                # Shared product sorting logic
        ├── repository.ts                     # Current storefront data access
        └── types.ts                          # Data contracts and types
```

Public catalog routes use explicit slugs, while `id` values remain internal identities for joins, cart state, and wishlist state. The database schema uses UUIDs for these identities. Product details are canonical at `/books/[slug]`.

## Storefront data flow

1. Server pages use `getStorefrontPageData()` from `src/lib/storefront/repository.ts` for homepage hero content and settings, and the repository's catalog readers for product, category, collection, and homepage section data. Product detail pages, collection pages, metadata, and static parameters use `getStoreProductCatalog()` for the database-backed catalog plus non-conflicting demo products. Admin product, category, editorial collection, and homepage-order screens use server-only queries from `src/lib/supabase/admin-products.ts`, `admin-categories.ts`, `admin-editorial-collections.ts`, and `admin-homepage-sections.ts`, plus authenticated Server Actions in their route segments.
2. Homepage hero content and settings come from `mock-content.ts`; demo books come from `src/lib/books.ts`, and demo series come from `mock-series.ts`. `getStoreProductCatalog()` combines published products, including unavailable products, from the public Supabase view with non-conflicting demo products when configured. `getStoreCategoryCatalog()` reads the published hierarchy and product assignments from Supabase; it uses demo categories if no published database categories exist. `getStoreEditorialCollectionCatalog()` reads published editorial collections and their ordered product assignments; it uses demo collections if no published database collections exist. `getStorefrontHomepageSections()` reads the global order, and `buildHomepageLayout()` turns each root category and image-backed editorial collection into presentation blocks while retaining the existing grouped UI for adjacent blocks of the same type. The pending follow-up migration adds triggers to keep categories and image-backed collections synchronized; `public.set_homepage_section_order()` will save the complete order atomically for an authorized administrator.
3. `buildStoreCatalog()` combines books and series into `StoreProduct` items with separate `id` and `slug` fields plus a `productKind` discriminator. Book-to-taxonomy links use internal `categoryIds`; editorial collection membership is kept separate.
4. `categories.ts` derives demo categories and literary genres from homepage taxonomy data. `editorial-collections.ts` derives demo collections from homepage shelf definitions; database collections are mapped separately by `storefront-editorial-collections.ts`. Each model has its own lookup functions and route behavior.
5. `CatalogProductsPage` shares presentation for category and editorial-collection detail pages. `CatalogLinkCard` is reused by category and collection indexes.
6. `StorefrontShell` composes the shared announcement bar (optional), header, page content, and footer. Server pages pass prepared data to presentation components rather than coupling catalog content to each UI component.
7. Admin sign-in uses a cookie-aware Supabase SSR client. `src/proxy.ts` refreshes sessions for `/admin`; the protected dashboard independently verifies signed claims and checks the current user's administrator allowlist membership through `public.is_store_admin()`. RLS remains the final database authorization boundary.

Storefront reads are kept behind `repository.ts`. The database adapter is isolated under `src/lib/supabase/`, and UI components receive the existing `StoreProduct` contract instead of querying Supabase directly.

## Supabase boundary

- Supabase CLI configuration and migration files live in the repository-level `/supabase` directory because the database is shared project infrastructure, not storefront source code.
- The catalog migration defines products, hierarchical `categories`, `category_products`, non-hierarchical `editorial_collections`, `editorial_collection_products`, administrator allowlisting, access policies, and cover storage. The follow-up migration adds the authenticated-only `public.is_store_admin()` check used by the app. Both migrations are applied to development. The `20261210145807_set_product_categories.sql` migration adds the administrator-only RPC used to replace a product's category assignments atomically and is applied to development. The `20261210203817_set_editorial_collection_products.sql` migration adds the corresponding atomic RPC for ordered editorial-collection membership and is also applied to development. The `20261211172117_limit_category_depth.sql` migration limits category hierarchies to two levels and is applied to development. The `20261211202537_manage_homepage_sections.sql` migration creates the homepage-order table and initial full-list ordering RPC; it is applied to development. The local `20261212011407_auto_sync_homepage_sections.sql` follow-up adds automatic root-category and image-backed collection synchronization, removes direct ordering-row writes, and hardens the full-list RPC as an administrator-only atomic reorder. Apply this follow-up to development before using the updated admin ordering screen.
- Category and editorial-collection slugs share the legacy `/collections/[slug]` namespace with series-product slugs, so the migration coordinates uniqueness across these types with shared transaction-level advisory locks. Book-product slugs use the separate `/books/[slug]` route namespace; product slugs remain unique within `products`.
- RLS allows public reads of published catalog rows and restricts writes to users in the administrator allowlist. The storefront data client uses only the public URL and publishable key; the Auth client uses the same publishable key with request-scoped cookies. No service-role key is used. Admin sign-in is restricted to existing Auth accounts present in `private.admin_users`; there is no public sign-up. The protected dashboard verifies claims and queries a no-argument boolean RPC for the current user's admin status, while RLS remains responsible for table and Storage authorization. Product details and category pages read published products through `storefront_products`, including products marked unavailable so the storefront can show their state and disable purchase actions; category pages also read `categories` and `category_products`, including child categories and ordered direct product assignments. Published editorial collections and their ordered product memberships are read from `editorial_collections` and `editorial_collection_products`. The homepage reads ordered blocks from `homepage_sections`; public RLS exposes only blocks whose category or image-backed collection is published. The pending follow-up migration synchronizes root-category and image-backed collection entries with database triggers, removes direct insert, update, and delete access to the order table, and provides `public.set_homepage_section_order()` to save a complete order atomically for an authorized administrator. Collection images, category images, and product covers use public paths in the `rofof-covers` bucket. Product covers, category images, and editorial collection images accept JPG, PNG, and WebP up to 2 MiB; server actions validate MIME type, size, and file signature before upload, and the bucket also restricts size and MIME types. Category deletion is blocked while child categories or product assignments exist; image objects are removed only after checking that no catalog record references them. Category-assignment replacement uses `public.set_product_categories()`, and editorial-collection membership replacement uses `public.set_editorial_collection_products()`; both are invoker-security functions with an administrator check and run atomically within a database transaction under existing RLS policies. A new editorial collection is kept unpublished until its ordered product memberships have been saved. Successful product, category, collection, and homepage section changes invalidate the corresponding tagged storefront reads. These reads are cached briefly with Next.js Cache Components. Homepage image links show published database collections that have an image; the editorial-collection index and detail routes use demo collections only while the database has no published collections. Homepage ordering in database mode is managed independently from category and collection display order. The catalog, admin-auth, product-category, editorial-collection membership, category-depth, and base homepage-order migrations are applied to development but not production; the automatic homepage synchronization follow-up is still local.
- The development connection currently reads the `public.storefront_products` view successfully. Confirm `public` schema exposure separately when configuring production; schema exposure is separate from SQL grants and RLS ([Supabase changelog](https://supabase.com/changelog/45329-breaking-change-tables-not-exposed-to-data-and-graphql-api-automatically)).

## Client state and browser storage

`StoreProvider` in `src/components/store-provider.tsx` manages cart and wishlist state in the browser. The state is stored in `localStorage` under versioned keys and restored when the application starts. This is browser-local persistence; it does not provide user accounts or server synchronization.

`src/app/layout.tsx` provides the root document, RTL direction, and `StoreProvider`. Checkout submits guest cash-on-delivery orders through a validated Server Action and the `public.create_storefront_order()` database function. Prices are recalculated from published, available database products; order items store title, slug, author, cover path, quantity, unit-price snapshots, and their original cart order. Shipping cost remains unset until the store confirms delivery. The order tables are private to administrators under RLS. The order migration must be applied to development before checkout submission works.

## Current routes

| Route | Purpose |
| --- | --- |
| `/` | Homepage and storefront sections |
| `/about` | About the store |
| `/admin/login` | Administrator sign-in; no public registration |
| `/admin` | Protected admin dashboard |
| `/admin/products` | Product list and filters for books and series |
| `/admin/products/new` | Create a book or series and upload its cover |
| `/admin/products/[id]` | Edit a product, cover, price, publication, availability, and badge |
| `/admin/categories` | Manage the category hierarchy and category images |
| `/admin/collections` | Manage editorial collections and ordered product membership |
| `/admin/homepage` | View and reorder up to 500 root-category and image-backed collection sections after the fixed hero |
| `/admin/categories/new` | Create a root or child category with an optional image |
| `/admin/categories/[id]` | Edit category details, hierarchy, image, order, and publication |
| `/admin/collections/new` | Create an editorial collection, image, and product membership |
| `/admin/collections/[id]` | Edit an editorial collection and its ordered product membership |
| `/books/[slug]` | Book or series details by public slug; legacy product-id URLs redirect to the canonical slug |
| `/categories/[slug]` | Category or literary-genre products |
| `/collections` | Legacy redirect to `/series` |
| `/collections/[slug]` | Editorial collection details; legacy category slugs redirect to `/categories/[slug]` |
| `/editorial-collections` | Editorial collection index |
| `/series` | Series index |
| `/checkout` | Guest cash-on-delivery order submission |
| `/offers` | Offers |
| `/wishlist` | Browser-local wishlist |
| `/terms` | Terms and conditions |
| `/privacy` | Privacy policy |

Legacy category and editorial-collection links resolve by their old identifiers and redirect to canonical slugs where needed. Legacy series-detail links under `/collections/[slug]` redirect to `/books/[slug]`. New category links use `/categories/[slug]`; “view all” from database category product shelves leads to `/categories/[slug]`, while curated editorial shelves lead to `/collections/[slug]`. The old `/books/[id]` route shape remains supported as an id-to-slug redirect.

## Current scope boundaries

- Homepage hero and storefront settings remain demo data stored in the codebase. In database mode, the hero stays fixed first; after the follow-up migration is applied, root categories and image-backed collections enter the homepage order automatically, and administrators can only reorder them below the hero. Root categories with children show child-category links; root categories without children show product shelves when published products are assigned. Draft categories and collections are not visible publicly. The fixed demo category heading, genres, and demo shelves appear when the category catalog uses demo data. Published editorial collections with images appear as image-only links; their detail pages show assigned products. The product catalog combines published database products with demo products that do not collide by slug or id, preserving existing demo links during this migration stage. The base homepage-order migration is applied to development; the automatic-sync follow-up remains local.
- Product administration is implemented for listing, creating, editing, cover uploads, pricing, badges, publication, availability, and category assignment. Category administration supports hierarchy, optional images on child categories, ordering, publication, and safe deletion. Editorial-collection administration supports images, publication, and ordered product membership. Homepage administration orders database-backed homepage sections separately from category, product, and collection order. Guest checkout can create cash-on-delivery orders, but order administration, inventory reservation, and production rate limiting remain outside the current scope. The development project must contain an authorized Auth user in `private.admin_users` for the admin panel to work.
- Cart and wishlist data are stored locally in the browser; they are not centralized user records.
- Guest checkout orders are stored in `orders` and `order_items` through `public.create_storefront_order()`. The local `20261215010000_create_checkout_orders.sql` migration must be applied to development before this checkout flow can submit orders. Production rate limiting, order administration, inventory reservation, and online payment integration remain future work.
- This document describes the current implementation. Add database integration, schema, deployment, and admin-panel details as those areas are implemented and their decisions are confirmed.
