import { cacheLife, cacheTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";
import { STOREFRONT_CACHE_TAGS } from "@/lib/storefront/cache-tags";
import type { StoreCatalogCategory } from "@/lib/storefront/categories";

export type StoreCategoryProductLink = {
  categoryId: string;
  productId: string;
  sortOrder: number;
};

export async function getPublishedStoreCategoryProductLinks(): Promise<StoreCategoryProductLink[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag(STOREFRONT_CACHE_TAGS.categories);

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("category_products")
    .select("category_id,product_id,sort_order")
    .order("category_id")
    .order("sort_order")
    .order("product_id");

  if (error) {
    throw new Error(`Unable to load category product links from Supabase: ${error.message}`);
  }

  return data.map(({ category_id: categoryId, product_id: productId, sort_order: sortOrder }) => ({
    categoryId,
    productId,
    sortOrder,
  }));
}

export async function getPublishedStoreCategories(): Promise<StoreCatalogCategory[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag(STOREFRONT_CACHE_TAGS.categories);

  const supabase = createSupabaseServerClient();
  const [categoryResult, productLinks] = await Promise.all([
    supabase
      .from("categories")
      .select("id,slug,name,description,image_path,parent_category_id,sort_order")
      .eq("is_published", true)
      .order("sort_order")
      .order("name"),
    getPublishedStoreCategoryProductLinks(),
  ]);

  if (categoryResult.error) {
    throw new Error(`Unable to load published categories from Supabase: ${categoryResult.error.message}`);
  }

  const visibleCategoryIds = new Set(categoryResult.data.map(({ id }) => id));
  const productIdsByCategory = new Map<string, string[]>();

  for (const { categoryId, productId } of productLinks) {
    if (!visibleCategoryIds.has(categoryId)) continue;

    const productIds = productIdsByCategory.get(categoryId) ?? [];
    productIds.push(productId);
    productIdsByCategory.set(categoryId, productIds);
  }

  return categoryResult.data.map((category): StoreCatalogCategory => ({
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description ?? "",
    kind: "category",
    productIds: productIdsByCategory.get(category.id) ?? [],
    parentCategoryId:
      category.parent_category_id && visibleCategoryIds.has(category.parent_category_id)
        ? category.parent_category_id
        : null,
    imageUrl: category.image_path
      ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(category.image_path).data.publicUrl
      : null,
    sortOrder: category.sort_order,
  }));
}
