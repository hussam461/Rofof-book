import type { HomePageData } from "@/lib/storefront/types";

export type StoreEditorialCollection = {
  id: string;
  slug: string;
  title: string;
  description: string;
  imageUrl: string | null;
  sortOrder: number;
  productIds: readonly string[];
};

export function getStoreEditorialCollections(
  homePage: HomePageData,
): StoreEditorialCollection[] {
  return homePage.shelves.map((shelf) => ({
    id: shelf.id,
    slug: shelf.slug,
    title: `${shelf.title} ${shelf.accent}`,
    description: shelf.description,
    imageUrl: null,
    sortOrder: 0,
    productIds: shelf.bookIds,
  }));
}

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
