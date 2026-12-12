import { allBooks } from "@/lib/books";
import { demoHomePageContent, demoStorefrontSettings } from "@/lib/storefront/mock-content";
import { demoBookSeries } from "@/lib/storefront/mock-series";
import { buildStoreCatalog } from "@/lib/storefront/catalog";
import { getStoreCategories, type StoreCatalogCategory } from "@/lib/storefront/categories";
import { getStoreEditorialCollections, type StoreEditorialCollection } from "@/lib/storefront/editorial-collections";
import { getPublishedStoreCategories } from "@/lib/supabase/storefront-categories";
import { getPublishedStoreEditorialCollections } from "@/lib/supabase/storefront-editorial-collections";
import { getPublishedStorefrontHomepageSections } from "@/lib/supabase/storefront-homepage-sections";
import { getPublishedStoreProducts } from "@/lib/supabase/storefront-products";
import { hasSupabasePublicConfig } from "@/lib/supabase/server";
import type { BookSeries, HomePageData, StorefrontRepository, StorefrontSettings, StoreProduct } from "@/lib/storefront/types";

const demoRepository: StorefrontRepository = {
  async getHomePageData(): Promise<HomePageData> {
    return {
      ...demoHomePageContent,
      books: allBooks,
    };
  },

  async getBookSeries(): Promise<readonly BookSeries[]> {
    return demoBookSeries;
  },

  async getStorefrontSettings(): Promise<StorefrontSettings> {
    return demoStorefrontSettings;
  },
};

export function getHomePageData(): Promise<HomePageData> {
  return demoRepository.getHomePageData();
}

export function getStorefrontSettings(): Promise<StorefrontSettings> {
  return demoRepository.getStorefrontSettings();
}

export function getBookSeries(): Promise<readonly BookSeries[]> {
  return demoRepository.getBookSeries();
}

async function getDemoStorefrontPageData() {
  const [homePage, settings, series] = await Promise.all([
    getHomePageData(),
    getStorefrontSettings(),
    getBookSeries(),
  ]);

  return {
    homePage,
    settings,
    series,
    products: buildStoreCatalog(homePage.books, series),
  };
}

export async function getStoreProductCatalog(): Promise<StoreProduct[]> {
  if (!hasSupabasePublicConfig()) {
    return (await getDemoStorefrontPageData()).products;
  }

  const [publishedProducts, demoStorefront] = await Promise.all([
    getPublishedStoreProducts(),
    getDemoStorefrontPageData(),
  ]);
  const databaseSlugs = new Set(publishedProducts.map(({ slug }) => slug));
  const databaseIds = new Set(publishedProducts.map(({ id }) => id));

  return [
    ...publishedProducts,
    ...demoStorefront.products.filter((product) => !databaseSlugs.has(product.slug) && !databaseIds.has(product.id)),
  ];
}

export async function getStoreCategoryCatalog(): Promise<{
  categories: StoreCatalogCategory[];
  source: "database" | "demo";
}> {
  const [homePage, databaseCategories] = await Promise.all([
    getHomePageData(),
    hasSupabasePublicConfig() ? getPublishedStoreCategories() : Promise.resolve(null),
  ]);

  if (databaseCategories?.length) {
    return { categories: databaseCategories, source: "database" };
  }

  return { categories: getStoreCategories(homePage), source: "demo" };
}

export async function getStoreEditorialCollectionCatalog(): Promise<{
  collections: StoreEditorialCollection[];
  source: "database" | "demo";
}> {
  const [homePage, databaseCollections] = await Promise.all([
    getHomePageData(),
    hasSupabasePublicConfig() ? getPublishedStoreEditorialCollections() : Promise.resolve(null),
  ]);

  if (databaseCollections?.length) {
    return { collections: databaseCollections, source: "database" };
  }

  return { collections: getStoreEditorialCollections(homePage), source: "demo" };
}

export function getStorefrontHomepageSections() {
  return hasSupabasePublicConfig()
    ? getPublishedStorefrontHomepageSections()
    : Promise.resolve([]);
}

export function getStorefrontPageData() {
  return getDemoStorefrontPageData();
}
