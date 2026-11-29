import type { HomePageData } from "@/lib/storefront/types";

export type StoreCollection = {
  id: string;
  title: string;
  description: string;
  kind: "category" | "genre" | "shelf";
  bookIds: readonly string[];
};

export function getStoreCollections(homePage: HomePageData): StoreCollection[] {
  const categoryCollections = homePage.categorySection.categories.map((category) => ({
    id: category.id,
    title: category.name,
    description: homePage.categorySection.description,
    kind: "category" as const,
    bookIds: homePage.books
      .filter((book) => book.collectionIds.includes(category.id))
      .map((book) => book.id),
  }));

  const genreCollections = homePage.genreSection.genres.map((genre) => ({
    id: genre.id,
    title: genre.name,
    description: homePage.genreSection.description,
    kind: "genre" as const,
    bookIds: homePage.books
      .filter((book) => book.collectionIds.includes(genre.id))
      .map((book) => book.id),
  }));

  const shelfCollections = homePage.shelves.map((shelf) => ({
    id: shelf.id,
    title: `${shelf.title} ${shelf.accent}`,
    description: shelf.description,
    kind: "shelf" as const,
    bookIds: shelf.bookIds,
  }));

  return [...categoryCollections, ...genreCollections, ...shelfCollections];
}

export function getStoreCollection(homePage: HomePageData, id: string) {
  return getStoreCollections(homePage).find((collection) => collection.id === id);
}
