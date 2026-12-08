import type { HomePageData } from "@/lib/storefront/types";

export type StoreCatalogCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  kind: "category" | "genre";
  bookIds: readonly string[];
};

function getCategoryBookIds(homePage: HomePageData, categoryId: string): string[] {
  return homePage.books.flatMap((book) =>
    book.categoryIds.includes(categoryId) ? [book.id] : [],
  );
}

export function getStoreCategories(homePage: HomePageData): StoreCatalogCategory[] {
  const categories = homePage.categorySection.categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: homePage.categorySection.description,
    kind: "category" as const,
    bookIds: getCategoryBookIds(homePage, category.id),
  }));

  const literaryGenres = homePage.genreSection.genres.map((genre) => ({
    id: genre.id,
    slug: genre.slug,
    name: genre.name,
    description: homePage.genreSection.description,
    kind: "genre" as const,
    bookIds: getCategoryBookIds(homePage, genre.id),
  }));

  return [...categories, ...literaryGenres];
}

export function getStoreCategoryBySlug(homePage: HomePageData, slug: string) {
  return getStoreCategories(homePage).find((category) => category.slug === slug);
}

export function getStoreCategoryById(homePage: HomePageData, id: string) {
  return getStoreCategories(homePage).find((category) => category.id === id);
}
