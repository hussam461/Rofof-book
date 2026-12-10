import { cacheLife, cacheTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPublishedStoreCategoryProductLinks } from "@/lib/supabase/storefront-categories";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";
import { STOREFRONT_CACHE_TAGS } from "@/lib/storefront/cache-tags";
import type { StoreProduct } from "@/lib/storefront/types";

export async function getPublishedStoreProducts(): Promise<StoreProduct[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag(STOREFRONT_CACHE_TAGS.products);

  const supabase = createSupabaseServerClient();
  const [productResult, categoryLinks] = await Promise.all([
    supabase
      .from("storefront_products")
      .select("*")
      .eq("is_published", true)
      .order("title"),
    getPublishedStoreCategoryProductLinks(),
  ]);

  if (productResult.error) {
    throw new Error(`Unable to load published products from Supabase: ${productResult.error.message}`);
  }

  const categoryIdsByProduct = new Map<string, string[]>();
  for (const { categoryId, productId } of categoryLinks) {
    const categoryIds = categoryIdsByProduct.get(productId) ?? [];
    categoryIds.push(categoryId);
    categoryIdsByProduct.set(productId, categoryIds);
  }

  return (productResult.data ?? []).map((row): StoreProduct => {
    if (
      !row.id ||
      !row.slug ||
      !row.title ||
      row.final_price_yer == null ||
      !row.product_type ||
      !row.cover_path
    ) {
      throw new Error("A published product is missing a required storefront field.");
    }

    if (row.product_type !== "book" && row.product_type !== "series") {
      throw new Error(`Unsupported storefront product type: ${row.product_type}`);
    }

    const coverImage = supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(row.cover_path).data.publicUrl;

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      description: row.description,
      author: row.author,
      price: row.final_price_yer,
      compareAtPrice: row.discount_percent ? row.base_price_yer : null,
      badge: row.promo_badge_label,
      cover: "",
      mark: row.title,
      coverImage,
      isAvailable: row.is_available ?? true,
      productKind: row.product_type,
      categoryIds: categoryIdsByProduct.get(row.id) ?? [],
    };
  });
}
