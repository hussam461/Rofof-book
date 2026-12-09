import "server-only";

import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { getSupabasePublicConfig } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

type AuthClient = SupabaseClient<Database>;

export type StoreAdminIdentity = {
  id: string;
  email: string | null;
};

export async function getStoreAdminIdentity(
  supabase: AuthClient,
): Promise<StoreAdminIdentity | null> {
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  const userId = claims?.sub;

  if (claimsError || typeof userId !== "string") return null;

  const { data: isAdmin, error: adminCheckError } = await supabase.rpc("is_store_admin");
  if (adminCheckError || isAdmin !== true) return null;

  const email = claims?.email;
  return {
    id: userId,
    email: typeof email === "string" ? email : null,
  };
}

export async function requireStoreAdmin(): Promise<StoreAdminIdentity> {
  if (!getSupabasePublicConfig()) redirect("/admin/login?setup=required");

  const supabase = await createSupabaseAuthServerClient();
  const identity = await getStoreAdminIdentity(supabase);
  if (!identity) redirect("/admin/login");

  return identity;
}
