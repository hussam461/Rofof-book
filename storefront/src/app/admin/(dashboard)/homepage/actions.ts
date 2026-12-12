"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { STOREFRONT_CACHE_TAGS } from "@/lib/storefront/cache-tags";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function finish(status: string): never {
  redirect(`/admin/homepage?status=${encodeURIComponent(status)}`);
}

function refreshHomepage() {
  updateTag(STOREFRONT_CACHE_TAGS.homepageSections);
  revalidatePath("/");
  revalidatePath("/admin/homepage");
}

export async function saveHomepageSectionOrder(formData: FormData) {
  await requireStoreAdmin();
  const rawSectionIds = formData.get("section_ids");
  if (typeof rawSectionIds !== "string") finish("invalid");

  let parsedSectionIds: unknown;
  try {
    parsedSectionIds = JSON.parse(rawSectionIds);
  } catch {
    finish("invalid");
  }

  if (
    !Array.isArray(parsedSectionIds)
    || !parsedSectionIds.every((id) => typeof id === "string" && UUID_PATTERN.test(id))
    || new Set(parsedSectionIds).size !== parsedSectionIds.length
  ) {
    finish("invalid");
  }

  if (parsedSectionIds.length > 500) finish("too_many");

  const supabase = await createSupabaseAuthServerClient();
  const { error } = await supabase.rpc("set_homepage_section_order", {
    p_section_ids: parsedSectionIds,
  });
  if (error?.code === "40001") finish("conflict");
  if (error) finish("error");

  refreshHomepage();
  finish("saved");
}
