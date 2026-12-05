import type { BookSeries, StoreBook, StoreProduct } from "@/lib/storefront/types";

export function buildStoreCatalog(
  books: readonly StoreBook[],
  series: readonly BookSeries[],
): StoreProduct[] {
  const bookProducts = books.map((book): StoreProduct => ({
    ...book,
    description: book.description ?? null,
    productKind: "book",
  }));

  const seriesProducts = series.map((item): StoreProduct => ({
    ...item,
    productKind: "series",
    collectionIds: [],
  }));

  const products = [...bookProducts, ...seriesProducts];
  const productIds = new Set<string>();

  for (const product of products) {
    if (!product.id.trim()) {
      throw new Error("Store products must have a non-empty id.");
    }
    if (productIds.has(product.id)) {
      throw new Error(`Duplicate store product id: ${product.id}`);
    }
    productIds.add(product.id);
  }

  return products;
}
