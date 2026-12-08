import "../../styles/collection-page.css";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StorefrontShell } from "@/components/storefront-shell";
import { CatalogProductsPage } from "@/components/catalog-products-page";
import { getStoreCategories, getStoreCategoryById, getStoreCategoryBySlug } from "@/lib/storefront/categories";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getHomePageData, getStorefrontPageData } from "@/lib/storefront/repository";

type CategoryPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const homePage = await getHomePageData();
  return getStoreCategories(homePage).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const [{ slug }, homePage] = await Promise.all([params, getHomePageData()]);
  const category = getStoreCategoryBySlug(homePage, slug);
  const legacyCategory = category ? null : getStoreCategoryById(homePage, slug);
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
  const { homePage, settings, products } = await getStorefrontPageData();
  const { slug } = await params;
  const category = getStoreCategoryBySlug(homePage, slug);
  if (!category) {
    const legacyCategory = getStoreCategoryById(homePage, slug);
    if (legacyCategory) redirect(`/categories/${legacyCategory.slug}`);
  }

  if (!category) notFound();

  const booksById = new Map(homePage.books.map((book) => [book.id, book] as const));
  const books = category.bookIds.flatMap((id) => {
    const book = booksById.get(id);
    return book ? [book] : [];
  });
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
        kindLabel={category.kind === "genre" ? "تصنيف أدبي" : "قسم كتب"}
        parentLabel="أقسام الكتب"
        parentHref="/#categories"
        products={books}
      />
    </StorefrontShell>
  );
}
