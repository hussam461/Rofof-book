# Admin Requirements: Product Badges and Availability

**Status:** Planned; no admin interface or inventory backend is currently implemented.

## Product badge controls

- The administrator must be able to control badges per product, including whether a badge is shown and the label displayed.
- Badges must not be applied globally or automatically to every product. A product without an explicitly enabled badge must show no badge.
- The administrator may select an appropriate label, such as “New”, “Bestseller”, or a promotional label, and hide or change it later.
- Badge labels should remain concise enough to fit clearly on product cards and product detail pages.

## Out-of-stock behavior

“Out of stock” is an inventory availability state, not merely a decorative badge. When a product is unavailable, the storefront must show the unavailable state and prevent adding that product to the cart or submitting it at checkout. Availability must be managed independently from promotional badge text so that changing or hiding a badge cannot accidentally make an unavailable product purchasable.

## Current implementation boundary

The catalog currently uses `StoreProduct` for both books and series. It has a nullable `badge` field (`string | null`) and a nullable `compareAtPrice` field, but no inventory availability field or admin controls. The storefront can display a non-empty demo badge value; a null or blank value produces no badge. These data fields do not constitute an implemented admin feature or inventory workflow.
