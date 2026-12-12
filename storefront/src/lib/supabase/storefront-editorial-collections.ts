import { cacheLife, cacheTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";
import { STOREFRONT_CACHE_TAGS } from "@/lib/storefront/cache-tags";
import type { StoreEditorialCollection } from "@/lib/storefront/editorial-collections";

type EditorialCollectionProductLink = {
  collectionId: string;
  productId: string;
};

async function getPublishedEditorialCollectionProductLinks(): Promise<EditorialCollectionProductLink[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag(STOREFRONT_CACHE_TAGS.editorialCollections);

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("editorial_collection_products")
    .select("editorial_collection_id,product_id,sort_order")
    .order("editorial_collection_id")
    .order("sort_order")
    .order("product_id");

  if (error) {
    throw new Error(`Unable to load editorial collection product links from Supabase: ${error.message}`);
  }

  return data.map(({ editorial_collection_id: collectionId, product_id: productId }) => ({
    collectionId,
    productId,
  }));
}

export async function getPublishedStoreEditorialCollections(): Promise<StoreEditorialCollection[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag(STOREFRONT_CACHE_TAGS.editorialCollections);

  const supabase = createSupabaseServerClient();
  const [collectionResult, productLinks] = await Promise.all([
    supabase
      .from("editorial_collections")
      .select("id,slug,name,description,image_path,sort_order")
      .eq("is_published", true)
      .order("sort_order")
      .order("name")
      .order("id"),
    getPublishedEditorialCollectionProductLinks(),
  ]);

  if (collectionResult.error) {
    throw new Error(`Unable to load published editorial collections from Supabase: ${collectionResult.error.message}`);
  }

  const productIdsByCollection = new Map<string, string[]>();
  for (const { collectionId, productId } of productLinks) {
    const productIds = productIdsByCollection.get(collectionId) ?? [];
    productIds.push(productId);
    productIdsByCollection.set(collectionId, productIds);
  }

  return collectionResult.data.map((collection): StoreEditorialCollection => ({
    id: collection.id,
    slug: collection.slug,
    title: collection.name,
    description: collection.description ?? "",
    imageUrl: collection.image_path
      ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(collection.image_path).data.publicUrl
      : null,
    sortOrder: collection.sort_order,
    productIds: productIdsByCollection.get(collection.id) ?? [],
  }));
}
