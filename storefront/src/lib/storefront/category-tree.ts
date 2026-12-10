import type { Tables } from "@/lib/supabase/database.types";

export type CategoryTreeItem = Pick<
  Tables<"categories">,
  "id" | "name" | "parent_category_id" | "sort_order"
>;

export type FlatCategory<T extends CategoryTreeItem = CategoryTreeItem> = {
  category: T;
  depth: number;
};

function compareCategories(a: CategoryTreeItem, b: CategoryTreeItem) {
  return a.sort_order - b.sort_order || a.name.localeCompare(b.name, "ar");
}

export function flattenCategoryTree<T extends CategoryTreeItem>(
  categories: readonly T[],
  excludedIds: ReadonlySet<string> = new Set(),
): FlatCategory<T>[] {
  const allowed = categories.filter((category) => !excludedIds.has(category.id));
  const allowedIds = new Set(allowed.map((category) => category.id));
  const byParent = new Map<string | null, T[]>();

  for (const category of allowed) {
    const parentId = category.parent_category_id && allowedIds.has(category.parent_category_id)
      ? category.parent_category_id
      : null;
    const siblings = byParent.get(parentId) ?? [];
    siblings.push(category);
    byParent.set(parentId, siblings);
  }

  for (const siblings of byParent.values()) siblings.sort(compareCategories);

  const result: FlatCategory<T>[] = [];
  const visited = new Set<string>();

  function visit(parentId: string | null, depth: number) {
    for (const category of byParent.get(parentId) ?? []) {
      if (visited.has(category.id)) continue;
      visited.add(category.id);
      result.push({ category, depth });
      visit(category.id, depth + 1);
    }
  }

  visit(null, 0);
  return result;
}

export function getCategoryDescendantIds(categories: readonly CategoryTreeItem[], categoryId: string) {
  const descendants = new Set<string>();
  const pending = [categoryId];

  while (pending.length) {
    const currentId = pending.pop();
    if (!currentId) continue;

    for (const category of categories) {
      if (category.parent_category_id !== currentId || descendants.has(category.id)) continue;
      descendants.add(category.id);
      pending.push(category.id);
    }
  }

  return descendants;
}
