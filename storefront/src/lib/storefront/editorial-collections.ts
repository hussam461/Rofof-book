export type StoreEditorialCollection = {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  productIds: readonly string[];
};

export function findStoreEditorialCollectionBySlug(
  collections: readonly StoreEditorialCollection[],
  slug: string,
) {
  return collections.find((collection) => collection.slug === slug);
}

export function findStoreEditorialCollectionById(
  collections: readonly StoreEditorialCollection[],
  id: string,
) {
  return collections.find((collection) => collection.id === id);
}
