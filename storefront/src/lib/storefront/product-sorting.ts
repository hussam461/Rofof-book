import type { StoreProduct } from "@/lib/storefront/types";

export const productSortOptions = [
  { value: "recommended", label: "المقترح" },
  { value: "price-ascending", label: "السعر: الأقل أولاً" },
  { value: "price-descending", label: "السعر: الأعلى أولاً" },
  { value: "title", label: "الاسم: أبجدياً" },
] as const;

export type ProductSortOrder = (typeof productSortOptions)[number]["value"];

type SortableProduct = Pick<StoreProduct, "price" | "title">;

export function sortStoreProducts<T extends SortableProduct>(
  products: readonly T[],
  sortOrder: ProductSortOrder,
): T[] {
  const sortedProducts = [...products];

  switch (sortOrder) {
    case "price-ascending":
      return sortedProducts.sort((first, second) => first.price - second.price);
    case "price-descending":
      return sortedProducts.sort((first, second) => second.price - first.price);
    case "title":
      return sortedProducts.sort((first, second) => first.title.localeCompare(second.title, "ar"));
    case "recommended":
    default:
      return sortedProducts;
  }
}
