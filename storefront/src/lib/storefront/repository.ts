import { allBooks } from "@/lib/books";
import { demoHomePageContent, demoStorefrontSettings } from "@/lib/storefront/mock-content";
import { demoBookSeries } from "@/lib/storefront/mock-series";
import { buildStoreCatalog } from "@/lib/storefront/catalog";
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

export async function getStoreProductCatalog(): Promise<StoreProduct[]> {
  const [homePage, series] = await Promise.all([getHomePageData(), getBookSeries()]);
  return buildStoreCatalog(homePage.books, series);
}

export async function getStorefrontPageData() {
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
