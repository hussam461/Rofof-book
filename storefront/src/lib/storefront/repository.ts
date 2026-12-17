import { storefrontConfig, storefrontSettings } from "@/lib/storefront/config";
import { getPublishedStoreCategories } from "@/lib/supabase/storefront-categories";
import { getPublishedStoreEditorialCollections } from "@/lib/supabase/storefront-editorial-collections";
import { getPublishedStorefrontHomepageSections } from "@/lib/supabase/storefront-homepage-sections";
import { getPublishedStoreProducts } from "@/lib/supabase/storefront-products";
import type { StoreCatalogCategory } from "@/lib/storefront/categories";
import type { StoreEditorialCollection } from "@/lib/storefront/editorial-collections";
import type { StoreProduct } from "@/lib/storefront/types";

export function getStoreProductCatalog(): Promise<StoreProduct[]> {
  return getPublishedStoreProducts();
}

export function getStoreCategoryCatalog(): Promise<StoreCatalogCategory[]> {
  return getPublishedStoreCategories();
}

export function getStoreEditorialCollectionCatalog(): Promise<StoreEditorialCollection[]> {
  return getPublishedStoreEditorialCollections();
}

export function getStorefrontHomepageSections() {
  return getPublishedStorefrontHomepageSections();
}

export async function getStorefrontPageData() {
  const products = await getStoreProductCatalog();

  return {
    config: storefrontConfig,
    settings: storefrontSettings,
    products,
  };
}
