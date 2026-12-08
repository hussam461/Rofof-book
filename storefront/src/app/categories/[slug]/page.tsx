import "../../styles/collection-page.css";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StorefrontShell } from "@/components/storefront-shell";
import { CatalogProductsPage } from "@/components/catalog-products-page";
import {
  findStoreCategoryById,
  findStoreCategoryBySlug,
} from "@/lib/storefront/categories";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getStoreCategoryCatalog, getStoreProductCatalog, getStorefrontPageData } from "@/lib/storefront/repository";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const { categories } = await getStoreCategoryCatalog();
  return categories.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const [{ slug }, categoryCatalog] = await Promise.all([
    params,
    getStoreCategoryCatalog(),
  ]);
  const category = findStoreCategoryBySlug(categoryCatalog.categories, slug);
  const legacyCategory = category
    ? null
    : findStoreCategoryById(categoryCatalog.categories, slug);
  const resolvedCategory = category ?? legacyCategory;

  if (!resolvedCategory) return { title: "التصنيف غير موجود | رفوف", robots: { index: false } };

  return {
    title: `${resolvedCategory.name} | رفوف`,
    description: `${resolvedCategory.description} تصفّح كتب ${resolvedCategory.name} في متجر رفوف.`,
    alternates: { canonical: `/categories/${resolvedCategory.slug}` },
    ...(legacyCategory ? { robots: { index: false } } : {}),
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const [{ homePage, settings }, products, categoryCatalog, { slug }] = await Promise.all([
    getStorefrontPageData(),
    getStoreProductCatalog(),
    getStoreCategoryCatalog(),
    params,
  ]);
  const category = findStoreCategoryBySlug(categoryCatalog.categories, slug);
  if (!category) {
    const legacyCategory = findStoreCategoryById(categoryCatalog.categories, slug);
    if (legacyCategory) redirect(`/categories/${legacyCategory.slug}`);
  }

  if (!category) notFound();

  const productsById = new Map(products.map((product) => [product.id, product] as const));
  const categoryProducts = category.productIds.flatMap((id) => {
    const product = productsById.get(id);
    return product ? [product] : [];
  });
  const childCategories = categoryCatalog.categories
    .filter((candidate) => candidate.parentCategoryId === category.id)
    .map(({ id, slug: categorySlug, name, imageUrl, description }) => ({
      id,
      slug: categorySlug,
      name,
      imageUrl,
      description,
    }));
  const navigation = getStoreNavigation(homePage.navigation);

  return (
    <StorefrontShell
      className="collection-storefront"
      settings={settings}
      products={products}
      navigation={navigation}
    >
      <CatalogProductsPage
        title={category.name}
        description={category.description}
        kindLabel={category.kind === "genre" ? "تصنيف أدبي" : category.parentCategoryId ? "تصنيف فرعي" : "قسم كتب"}
        parentLabel="أقسام الكتب"
        parentHref="/#categories"
        products={categoryProducts}
        childCategories={childCategories}
      />
    </StorefrontShell>
  );
}
