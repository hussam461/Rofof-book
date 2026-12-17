export type StoreCatalogCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  kind: "category";
  productIds: readonly string[];
  parentCategoryId: string | null;
  imageUrl: string | null;
  sortOrder: number;
};

export function findStoreCategoryBySlug(categories: readonly StoreCatalogCategory[], slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function findStoreCategoryById(categories: readonly StoreCatalogCategory[], id: string) {
  return categories.find((category) => category.id === id);
}
