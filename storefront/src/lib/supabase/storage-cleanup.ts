import "server-only";

import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";

type AuthServerClient = Awaited<ReturnType<typeof createSupabaseAuthServerClient>>;

export async function removeStoreImageIfUnreferenced(supabase: AuthServerClient, path: string) {
  try {
    const [products, categories, collections] = await Promise.all([
      supabase.from("products").select("id").eq("cover_path", path).limit(1),
      supabase.from("categories").select("id").eq("image_path", path).limit(1),
      supabase.from("editorial_collections").select("id").eq("image_path", path).limit(1),
    ]);

    // Preserve the object if reference checks fail; cleanup must not break a successful save.
    if (products.error || categories.error || collections.error) return;
    if (products.data.length || categories.data.length || collections.data.length) return;

    await supabase.storage.from(STORE_COVERS_BUCKET).remove([path]);
  } catch {
    // The database update is authoritative; a later cleanup can remove an orphaned object.
  }
}
