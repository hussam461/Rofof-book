# Admin Product Management

**Status:** Initial product-management screens are implemented against the development Supabase project. This is not yet a complete inventory or order-management system.

## Implemented product controls

- Administrators can list, search, and filter books and series by product type, publication status, and availability.
- Administrators can create products and edit existing product details, including title, author, description, base price, discount, publication year, page count, and optional promotional badge.
- Product type and public slug are fixed after creation. The database generates the slug from the title.
- Product covers accept JPG, PNG, and WebP files with a maximum file size of 2 MiB. A published product must have a cover. Replacing a cover uploads a new object and then attempts to remove the old object.
- Draft products are hidden from public catalog reads. Published but unavailable products remain visible and are marked unavailable.
- Product changes invalidate the cached storefront product, category, and editorial-collection reads.

## Availability behavior

Availability is separate from promotional badge text. When a published product is unavailable, storefront add-to-cart and buy-now controls are disabled. The cart identifies unavailable items and blocks checkout navigation until they are removed. The checkout preview also blocks its demo confirmation if an unavailable item is present, including when opened through a direct-item URL.

The cart and checkout are still browser-side demonstrations. No order is submitted or persisted. Before real order processing is introduced, the server must re-check current product publication, availability, and price at order creation; client-side checks are not an authorization or inventory boundary.

## Security and data boundary

- Admin pages and write actions require an authenticated store administrator.
- Writes use the cookie-aware Supabase Auth client and remain subject to database row-level security. The application does not use a service-role key.
- Cover uploads use the existing public `rofof-covers` bucket and its administrator Storage policies. The Server Action checks MIME type and the 2 MiB limit before upload; the bucket also has its own size and content-type restrictions.
- Do not treat the admin form's validation or browser state as a substitute for database constraints and RLS.

## Not implemented yet

- Category and editorial-collection management, including product assignments.
- Inventory counts, stock movements, reservations, and automatic stock deduction.
- Order submission, order administration, customer accounts, and payment processing.
- A full administrative audit trail or role system beyond the current administrator allowlist.
