import type { HomePageData } from "@/lib/storefront/types";

export type StoreCatalogCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  kind: "category" | "genre";
  productIds: readonly string[];
  parentCategoryId: string | null;
  imageUrl: string | null;
  sortOrder: number;
};

function getCategoryProductIds(homePage: HomePageData, categoryId: string): string[] {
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
    productIds: getCategoryProductIds(homePage, category.id),
    parentCategoryId: null,
    imageUrl: category.imageUrl ?? null,
    sortOrder: 0,
  }));

  const literaryGenres = homePage.genreSection.genres.map((genre) => ({
    id: genre.id,
    slug: genre.slug,
    name: genre.name,
    description: homePage.genreSection.description,
    kind: "genre" as const,
    productIds: getCategoryProductIds(homePage, genre.id),
    parentCategoryId: null,
    imageUrl: genre.imageUrl ?? null,
    sortOrder: 0,
  }));

  return [...categories, ...literaryGenres];
}

export function getStoreCategoryBySlug(homePage: HomePageData, slug: string) {
  return getStoreCategories(homePage).find((category) => category.slug === slug);
}

export function getStoreCategoryById(homePage: HomePageData, id: string) {
  return getStoreCategories(homePage).find((category) => category.id === id);
}

export function findStoreCategoryBySlug(categories: readonly StoreCatalogCategory[], slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function findStoreCategoryById(categories: readonly StoreCatalogCategory[], id: string) {
  return categories.find((category) => category.id === id);
}
