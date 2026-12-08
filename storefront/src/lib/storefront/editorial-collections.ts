import type { HomePageData } from "@/lib/storefront/types";

export type StoreEditorialCollection = {
  id: string;
  slug: string;
  title: string;
  description: string;
  bookIds: readonly string[];
};

export function getStoreEditorialCollections(
  homePage: HomePageData,
): StoreEditorialCollection[] {
  return homePage.shelves.map((shelf) => ({
    id: shelf.id,
    slug: shelf.slug,
    title: `${shelf.title} ${shelf.accent}`,
    description: shelf.description,
    bookIds: shelf.bookIds,
  }));
}

export function getStoreEditorialCollectionBySlug(homePage: HomePageData, slug: string) {
  return getStoreEditorialCollections(homePage).find((collection) => collection.slug === slug);
}

export function getStoreEditorialCollectionById(homePage: HomePageData, id: string) {
  return getStoreEditorialCollections(homePage).find((collection) => collection.id === id);
}
