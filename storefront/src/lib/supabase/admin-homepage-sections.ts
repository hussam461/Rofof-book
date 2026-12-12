import "server-only";

import type { Tables } from "@/lib/supabase/database.types";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { fetchAllAdminRows } from "@/lib/supabase/admin-editorial-collections";
import { STORE_COVERS_BUCKET } from "@/lib/supabase/storage";

type HomepageSectionRow = Pick<
  Tables<"homepage_sections">,
  "id" | "section_type" | "category_id" | "editorial_collection_id" | "sort_order"
>;

type CategoryRow = Pick<
  Tables<"categories">,
  "id" | "name" | "parent_category_id" | "is_published"
>;

type CollectionRow = Pick<
  Tables<"editorial_collections">,
  "id" | "name" | "image_path" | "is_published"
>;

export type AdminHomepageSection = {
  id: string;
  sectionType: "category" | "editorial_collection";
  title: string;
  imageUrl: string | null;
  isPublished: boolean;
  detail: string;
};

export async function getAdminHomepageSections() {
  await requireStoreAdmin();
  const supabase = await createSupabaseAuthServerClient();

  const [sectionRows, categories, collections] = await Promise.all([
    fetchAllAdminRows<HomepageSectionRow>(
      (from, to) => supabase
        .from("homepage_sections")
        .select("id,section_type,category_id,editorial_collection_id,sort_order")
        .order("sort_order")
        .order("id")
        .range(from, to),
      "Unable to load homepage section order",
    ),
    fetchAllAdminRows<CategoryRow>(
      (from, to) => supabase
        .from("categories")
        .select("id,name,parent_category_id,is_published")
        .order("name")
        .order("id")
        .range(from, to),
      "Unable to load homepage categories",
    ),
    fetchAllAdminRows<CollectionRow>(
      (from, to) => supabase
        .from("editorial_collections")
        .select("id,name,image_path,is_published")
        .order("name")
        .order("id")
        .range(from, to),
      "Unable to load homepage collections",
    ),
  ]);

  const categoriesById = new Map(categories.map((category) => [category.id, category]));
  const collectionsById = new Map(collections.map((collection) => [collection.id, collection]));
  const childCounts = new Map<string, number>();
  for (const category of categories) {
    if (category.parent_category_id) {
      childCounts.set(category.parent_category_id, (childCounts.get(category.parent_category_id) ?? 0) + 1);
    }
  }

  const sections = sectionRows.flatMap((section): AdminHomepageSection[] => {
    if (section.section_type === "category" && section.category_id) {
      const category = categoriesById.get(section.category_id);
      if (!category) return [];
      const childCount = childCounts.get(category.id) ?? 0;

      return [{
        id: section.id,
        sectionType: "category",
        title: category.name,
        imageUrl: null,
        isPublished: category.is_published,
        detail: childCount > 0 ? `${childCount} تصنيفات فرعية` : "رف كتب · يعرض عند وجود منتجات منشورة",
      }];
    }

    if (section.section_type === "editorial_collection" && section.editorial_collection_id) {
      const collection = collectionsById.get(section.editorial_collection_id);
      if (!collection) return [];
      return [{
        id: section.id,
        sectionType: "editorial_collection",
        title: collection.name,
        imageUrl: collection.image_path
          ? supabase.storage.from(STORE_COVERS_BUCKET).getPublicUrl(collection.image_path).data.publicUrl
          : null,
        isPublished: collection.is_published,
        detail: "مجموعة مصوّرة",
      }];
    }

    return [];
  });

  return { sections };
}
