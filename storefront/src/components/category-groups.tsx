import Link from "next/link";
import { CatalogLinkCard } from "@/components/catalog-link-card";
import type { CatalogLinkCardContent } from "@/lib/storefront/types";

export type CategoryGroup = {
  id: string;
  slug: string;
  name: string;
  children: CatalogLinkCardContent[];
};

type CategoryGroupsProps = {
  groups: CategoryGroup[];
};

export function CategoryGroups({ groups }: CategoryGroupsProps) {
  if (groups.length === 0) return null;

  return (
    <div className="category-groups shell">
      {groups.map((group) => (
        <section className="category-group" key={group.id} aria-labelledby={`category-group-${group.id}`}>
          <h2 id={`category-group-${group.id}`}>
            <Link href={`/categories/${group.slug}`}>{group.name}</Link>
          </h2>
          <div className="category-group-grid">
            {group.children.map((category) => (
              <CatalogLinkCard key={category.id} item={category} variant="subcategory" />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
