import { cacheLife } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { StoreProduct } from "@/lib/storefront/types";

const COVERS_BUCKET = "rofof-covers";

export async function getPublishedStoreProducts(): Promise<StoreProduct[]> {
  "use cache";

  cacheLife("minutes");

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("storefront_products")
    .select("*")
    .eq("is_published", true)
    .eq("is_available", true)
    .order("title");

  if (error) {
    throw new Error(`Unable to load published products from Supabase: ${error.message}`);
  }

  return (data ?? []).map((row): StoreProduct => {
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

    const coverImage = supabase.storage.from(COVERS_BUCKET).getPublicUrl(row.cover_path).data.publicUrl;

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
      productKind: row.product_type,
      categoryIds: [],
    };
  });
}
