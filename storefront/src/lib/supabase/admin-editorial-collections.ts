import "server-only";

import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SEARCH_RESULT_LIMIT = 25;
const ADMIN_QUERY_PAGE_SIZE = 500;

type AdminPage<T> = {
  data: T[] | null;
  error: { message: string } | null;
};

export async function fetchAllAdminRows<T>(
  fetchPage: (from: number, to: number) => PromiseLike<AdminPage<T>>,
  errorContext: string,
): Promise<T[]> {
  const rows: T[] = [];
  let offset = 0;

  while (true) {
    const { data, error } = await fetchPage(offset, offset + ADMIN_QUERY_PAGE_SIZE - 1);
    if (error) throw new Error(`${errorContext}: ${error.message}`);

    const page = data ?? [];
    if (page.length === 0) return rows;

    rows.push(...page);
    // Advance by the number actually returned; the project's API row cap may
    // be lower than the requested page size.
    offset += page.length;
  }
}

export type AdminCollectionProduct = {
  id: string;
  title: string;
  author: string | null;
  is_published: boolean;
  coverUrl: string | null;
};

function includeCoverUrl(
  supabase: Awaited<ReturnType<typeof createSupabaseAuthServerClient>>,
  product: Omit<AdminCollectionProduct, "coverUrl"> & { cover_path: string | null },
): AdminCollectionProduct {
  return {
    id: product.id,
    title: product.title,
    author: product.author,
    is_published: product.is_published,
    coverUrl: product.cover_path
      ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(product.cover_path).data.publicUrl
      : null,
  };
}

export async function getAdminEditorialCollections() {
  await requireStoreAdmin();
  const supabase = await createSupabaseAuthServerClient();
  const [collections, links] = await Promise.all([
    fetchAllAdminRows(
      (from, to) => supabase
        .from("editorial_collections")
        .select("id,slug,name,description,image_path,sort_order,is_published,updated_at")
        .order("sort_order")
        .order("name")
        .order("id")
        .range(from, to),
      "Unable to load editorial collections",
    ),
    fetchAllAdminRows(
      (from, to) => supabase
        .from("editorial_collection_products")
        .select("editorial_collection_id,product_id")
        .order("editorial_collection_id")
        .order("product_id")
        .range(from, to),
      "Unable to load editorial collection counts",
    ),
  ]);

  const productCounts = new Map<string, number>();
  for (const { editorial_collection_id: collectionId } of links) {
    productCounts.set(collectionId, (productCounts.get(collectionId) ?? 0) + 1);
  }

  return collections.map((collection) => ({
    ...collection,
    imageUrl: collection.image_path
      ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(collection.image_path).data.publicUrl
      : null,
    productCount: productCounts.get(collection.id) ?? 0,
  }));
}

export async function getAdminEditorialCollectionById(id: string) {
  await requireStoreAdmin();
  if (!UUID_PATTERN.test(id)) return null;

  const supabase = await createSupabaseAuthServerClient();
  const [collectionResult, links] = await Promise.all([
    supabase
      .from("editorial_collections")
      .select("id,slug,name,description,image_path,sort_order,is_published")
      .eq("id", id)
      .maybeSingle(),
    fetchAllAdminRows(
      (from, to) => supabase
        .from("editorial_collection_products")
        .select("product_id,sort_order")
        .eq("editorial_collection_id", id)
        .order("product_id")
        .range(from, to),
      "Unable to load editorial collection products",
    ),
  ]);

  if (collectionResult.error) throw new Error(`Unable to load editorial collection: ${collectionResult.error.message}`);
  if (!collectionResult.data) return null;

  const orderedLinks = [...links].sort((left, right) =>
    left.sort_order - right.sort_order || left.product_id.localeCompare(right.product_id),
  );
  const orderedProductIds = orderedLinks.map(({ product_id }) => product_id);
  const productIdBatches = Array.from(
    { length: Math.ceil(orderedProductIds.length / ADMIN_QUERY_PAGE_SIZE) },
    (_, index) => orderedProductIds.slice(index * ADMIN_QUERY_PAGE_SIZE, (index + 1) * ADMIN_QUERY_PAGE_SIZE),
  );
  const productBatches = await Promise.all(productIdBatches.map((productIds) =>
    fetchAllAdminRows(
      (from, to) => supabase
        .from("products")
        .select("id,title,author,is_published,cover_path")
        .in("id", productIds)
        .order("id")
        .range(from, to),
      "Unable to load collection product details",
    ),
  ));
  const collectionProducts = productBatches.flat();

  if (collectionProducts.length !== orderedProductIds.length) {
    throw new Error("Unable to load every product assigned to the editorial collection.");
  }

  const productsById = new Map(collectionProducts.map((product) => [product.id, includeCoverUrl(supabase, product)]));
  const products = orderedProductIds.flatMap((productId) => {
    const product = productsById.get(productId);
    return product ? [product] : [];
  });

  return {
    ...collectionResult.data,
    imageUrl: collectionResult.data.image_path
      ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(collectionResult.data.image_path).data.publicUrl
      : null,
    products,
  };
}

export async function searchAdminCollectionProducts(query: string): Promise<AdminCollectionProduct[]> {
  await requireStoreAdmin();
  const normalizedQuery = query.trim().slice(0, 120);
  if (normalizedQuery.length < 2) return [];

  const escapedQuery = normalizedQuery.replace(/[\\%_]/g, "\\$&");
  const supabase = await createSupabaseAuthServerClient();
  const { data, error } = await supabase
    .from("products")
    .select("id,title,author,is_published,cover_path")
    .ilike("title", `%${escapedQuery}%`)
    .order("title")
    .order("id")
    .limit(SEARCH_RESULT_LIMIT);

  if (error) throw new Error(`Unable to search collection products: ${error.message}`);
  return data.map((product) => includeCoverUrl(supabase, product));
}
