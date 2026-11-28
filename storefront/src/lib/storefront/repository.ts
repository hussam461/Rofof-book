import { allBooks } from "@/lib/books";
import { demoHomePageContent, demoStorefrontSettings } from "@/lib/storefront/mock-content";
import type { HomePageData, StorefrontRepository, StorefrontSettings } from "@/lib/storefront/types";

const demoRepository: StorefrontRepository = {
  async getHomePageData(): Promise<HomePageData> {
    return {
      ...demoHomePageContent,
      books: allBooks,
    };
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
