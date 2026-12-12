import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { STOREFRONT_CACHE_TAGS } from "@/lib/storefront/cache-tags";

export type StorefrontHomepageSection = {
  id: string;
  sectionType: "category" | "editorial_collection";
  categoryId: string | null;
  editorialCollectionId: string | null;
  sortOrder: number;
};

export async function getPublishedStorefrontHomepageSections(): Promise<StorefrontHomepageSection[]> {
  "use cache";

  cacheLife("minutes");
  cacheTag(STOREFRONT_CACHE_TAGS.homepageSections);

  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from("homepage_sections")
    .select("id,section_type,category_id,editorial_collection_id,sort_order")
    .order("sort_order")
    .order("id");

  if (error) {
    throw new Error(`Unable to load published homepage sections from Supabase: ${error.message}`);
  }

  return data.flatMap((section): StorefrontHomepageSection[] => {
    if (section.section_type === "category" && section.category_id) {
      return [{
        id: section.id,
        sectionType: "category",
        categoryId: section.category_id,
        editorialCollectionId: null,
        sortOrder: section.sort_order,
      }];
    }

    if (section.section_type === "editorial_collection" && section.editorial_collection_id) {
      return [{
        id: section.id,
        sectionType: "editorial_collection",
        categoryId: null,
        editorialCollectionId: section.editorial_collection_id,
        sortOrder: section.sort_order,
      }];
    }

    return [];
  });
}
