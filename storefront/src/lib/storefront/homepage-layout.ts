import type { StoreEditorialCollection } from "@/lib/storefront/editorial-collections";
import type { StoreCatalogCategory } from "@/lib/storefront/categories";
import type { StorefrontHomepageSection } from "@/lib/supabase/storefront-homepage-sections";
import type { BookShelfProps } from "@/components/book-shelf";
import type { ProductCardItem } from "@/components/product-card";
import type { StoreProduct } from "@/lib/storefront/types";

export type HomepageCategoryGroup = {
  id: string;
  slug: string;
  name: string;
  children: Array<{
    id: string;
    slug: string;
    name: string;
    imageUrl: string | null;
  }>;
};

type FeaturedCollection = StoreEditorialCollection & { imageUrl: string };

function withImage(collection: StoreEditorialCollection): FeaturedCollection | null {
  return collection.imageUrl ? { ...collection, imageUrl: collection.imageUrl } : null;
}

export type HomepageContentBlock =
  | { type: "category_groups"; id: string; groups: HomepageCategoryGroup[] }
  | { type: "category_shelf"; id: string; shelf: BookShelfProps }
  | { type: "editorial_collections"; id: string; collections: FeaturedCollection[] };

const categoryShelfTones = ["shelf-section--ivory", "shelf-section--sage", "shelf-section--cream"] as const;

function resolveProducts(productIds: readonly string[], productsById: ReadonlyMap<string, StoreProduct>) {
  return productIds.flatMap((id): ProductCardItem[] => {
    const product = productsById.get(id);
    return product ? [product] : [];
  });
}

export function buildHomepageLayout(
  sections: readonly StorefrontHomepageSection[],
  categories: readonly StoreCatalogCategory[],
  editorialCollections: readonly StoreEditorialCollection[],
  products: readonly StoreProduct[],
): HomepageContentBlock[] {
  const categoriesById = new Map(categories.map((category) => [category.id, category]));
  const collectionsById = new Map(editorialCollections.map((collection) => [collection.id, collection]));
  const productsById = new Map(products.map((product) => [product.id, product]));
  const rootCategoryIndexes = new Map(
    categories
      .filter((category) => category.parentCategoryId === null)
      .map((category, index) => [category.id, index]),
  );
  const childrenByParentId = new Map<string, StoreCatalogCategory[]>();

  for (const category of categories) {
    if (!category.parentCategoryId) continue;
    const children = childrenByParentId.get(category.parentCategoryId) ?? [];
    children.push(category);
    childrenByParentId.set(category.parentCategoryId, children);
  }

  const blocks: HomepageContentBlock[] = [];

  for (const section of sections) {
    if (section.sectionType === "editorial_collection" && section.editorialCollectionId) {
      const collection = collectionsById.get(section.editorialCollectionId);
      if (!collection) continue;
      const featuredCollection = withImage(collection);
      if (!featuredCollection) continue;

      const previousBlock = blocks[blocks.length - 1];
      if (previousBlock?.type === "editorial_collections") {
        previousBlock.collections.push(featuredCollection);
      } else {
        blocks.push({
          type: "editorial_collections",
          id: section.id,
          collections: [featuredCollection],
        });
      }
      continue;
    }

    if (section.sectionType !== "category" || !section.categoryId) continue;
    const category = categoriesById.get(section.categoryId);
    if (!category || category.parentCategoryId) continue;

    const children = childrenByParentId.get(category.id) ?? [];
    if (children.length > 0) {
      const group: HomepageCategoryGroup = {
        id: category.id,
        slug: category.slug,
        name: category.name,
        children: children.map(({ id, slug, name, imageUrl }) => ({ id, slug, name, imageUrl })),
      };
      const previousBlock = blocks[blocks.length - 1];
      if (previousBlock?.type === "category_groups") {
        previousBlock.groups.push(group);
      } else {
        blocks.push({ type: "category_groups", id: section.id, groups: [group] });
      }
      continue;
    }

    const books = resolveProducts(category.productIds, productsById);
    if (books.length === 0) continue;

    const shelf: BookShelfProps = {
      id: `category-${category.id}`,
      slug: category.slug,
      title: category.name,
      books,
      tone: categoryShelfTones[(rootCategoryIndexes.get(category.id) ?? 0) % categoryShelfTones.length],
      viewAllHref: `/categories/${category.slug}`,
    };
    blocks.push({ type: "category_shelf", id: section.id, shelf });
  }

  return blocks;
}
