import "server-only";

import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";

export const ADMIN_PRODUCT_PAGE_SIZE = 20;

export type AdminProductFilters = {
  query: string;
  page: number;
  type: "all" | "book" | "series";
  publication: "all" | "published" | "draft";
  availability: "all" | "available" | "unavailable";
};

function includeCoverUrl<T extends { cover_path: string | null }>(
  supabase: Awaited<ReturnType<typeof createSupabaseAuthServerClient>>,
  product: T,
) {
  return {
    ...product,
    coverUrl: product.cover_path
      ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(product.cover_path).data.publicUrl
      : null,
  };
}

export async function getAdminProducts(filters: AdminProductFilters) {
  await requireStoreAdmin();
  const supabase = await createSupabaseAuthServerClient();
  const offset = (filters.page - 1) * ADMIN_PRODUCT_PAGE_SIZE;

  let query = supabase
    .from("products")
    .select("*")
    .order("updated_at", { ascending: false })
    .order("id")
    .range(offset, offset + ADMIN_PRODUCT_PAGE_SIZE);

  if (filters.query) {
    const escapedQuery = filters.query.replace(/[\\%_]/g, "\\$&");
    query = query.ilike("title", `%${escapedQuery}%`);
  }

  if (filters.type !== "all") query = query.eq("product_type", filters.type);
  if (filters.publication !== "all") query = query.eq("is_published", filters.publication === "published");
  if (filters.availability !== "all") query = query.eq("is_available", filters.availability === "available");

  const { data, error } = await query;
  if (error) throw new Error(`Unable to load admin products: ${error.message}`);

  const hasNextPage = data.length > ADMIN_PRODUCT_PAGE_SIZE;
  return {
    products: (hasNextPage ? data.slice(0, ADMIN_PRODUCT_PAGE_SIZE) : data).map((product) => includeCoverUrl(supabase, product)),
    hasNextPage,
    hasPreviousPage: filters.page > 1,
  };
}

export async function getAdminProductById(id: string) {
  await requireStoreAdmin();
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    return null;
  }

  const supabase = await createSupabaseAuthServerClient();
  const { data, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();

  if (error) throw new Error(`Unable to load admin product: ${error.message}`);
  if (!data) return null;

  const { data: categoryLinks, error: categoryError } = await supabase
    .from("category_products")
    .select("category_id")
    .eq("product_id", id)
    .order("sort_order")
    .order("category_id");

  if (categoryError) throw new Error(`Unable to load product categories: ${categoryError.message}`);
  return { ...includeCoverUrl(supabase, data), categoryIds: categoryLinks.map((link) => link.category_id) };
}
