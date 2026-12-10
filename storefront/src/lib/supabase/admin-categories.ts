import "server-only";

import type { Tables } from "@/lib/supabase/database.types";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type AdminCategory = Tables<"categories"> & {
  imageUrl: string | null;
  childCount: number;
};

export type AdminCategoryOption = Pick<
  Tables<"categories">,
  "id" | "name" | "parent_category_id" | "is_published" | "sort_order"
>;

export async function getAdminCategoryOptions(): Promise<AdminCategoryOption[]> {
  await requireStoreAdmin();
  const supabase = await createSupabaseAuthServerClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id,name,parent_category_id,is_published,sort_order")
    .order("sort_order")
    .order("name");

  if (error) throw new Error(`Unable to load admin category options: ${error.message}`);
  return data;
}

export async function getAdminCategories(): Promise<AdminCategory[]> {
  await requireStoreAdmin();
  const supabase = await createSupabaseAuthServerClient();
  const categoryResult = await supabase.from("categories").select("*").order("sort_order").order("name");

  if (categoryResult.error) throw new Error(`Unable to load admin categories: ${categoryResult.error.message}`);

  const childCounts = new Map<string, number>();
  for (const category of categoryResult.data) {
    if (!category.parent_category_id) continue;
    childCounts.set(category.parent_category_id, (childCounts.get(category.parent_category_id) ?? 0) + 1);
  }

  return categoryResult.data.map((category) => ({
    ...category,
    imageUrl: category.image_path
      ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(category.image_path).data.publicUrl
      : null,
    childCount: childCounts.get(category.id) ?? 0,
  }));
}

export async function getAdminCategoryById(id: string) {
  await requireStoreAdmin();
  if (!UUID_PATTERN.test(id)) return null;

  const supabase = await createSupabaseAuthServerClient();
  const { data, error } = await supabase.from("categories").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Unable to load admin category: ${error.message}`);

  return data
    ? {
        ...data,
        imageUrl: data.image_path
          ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(data.image_path).data.publicUrl
          : null,
      }
    : null;
}
