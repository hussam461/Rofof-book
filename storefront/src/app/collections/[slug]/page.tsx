import "../../styles/collection-page.css";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StorefrontShell } from "@/components/storefront-shell";
import { CatalogProductsPage } from "@/components/catalog-products-page";
import { findStoreCategoryById, findStoreCategoryBySlug } from "@/lib/storefront/categories";
import { getStoreEditorialCollectionById, getStoreEditorialCollectionBySlug, getStoreEditorialCollections } from "@/lib/storefront/editorial-collections";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getBookSeries, getHomePageData, getStoreCategoryCatalog, getStorefrontPageData } from "@/lib/storefront/repository";

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  const [homePage, series, categoryCatalog] = await Promise.all([
    getHomePageData(),
    getBookSeries(),
    getStoreCategoryCatalog(),
  ]);
  const slugs = [
    ...categoryCatalog.categories.flatMap(({ id, slug }) => [slug, id]),
    ...getStoreEditorialCollections(homePage).flatMap(({ id, slug }) => [slug, id]),
    ...series.flatMap(({ id, slug }) => [slug, id]),
  ];

  return [...new Set(slugs)].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const [{ slug }, homePage, series, categoryCatalog] = await Promise.all([
    params,
    getHomePageData(),
    getBookSeries(),
    getStoreCategoryCatalog(),
  ]);
  const category = findStoreCategoryBySlug(categoryCatalog.categories, slug);
  const legacyCategory = category ? null : findStoreCategoryById(categoryCatalog.categories, slug);
  const resolvedCategory = category ?? legacyCategory;
  if (resolvedCategory) {
    return {
      title: `${resolvedCategory.name} | رفوف`,
      alternates: { canonical: `/categories/${resolvedCategory.slug}` },
      robots: { index: false },
    };
  }

  const collection = getStoreEditorialCollectionBySlug(homePage, slug);
  const legacyCollection = collection ? null : getStoreEditorialCollectionById(homePage, slug);
  const resolvedCollection = collection ?? legacyCollection;
  if (resolvedCollection) {
    return {
      title: `${resolvedCollection.title} | رفوف`,
      description: `${resolvedCollection.description} تصفّح كتب ${resolvedCollection.title} في متجر رفوف.`,
      alternates: { canonical: `/collections/${resolvedCollection.slug}` },
      ...(legacyCollection ? { robots: { index: false } } : {}),
    };
  }

  const seriesProduct = series.find((item) => item.slug === slug)
    ?? series.find((item) => item.id === slug);
  if (seriesProduct) {
    return {
      title: `${seriesProduct.title} | رفوف`,
      description: seriesProduct.description,
      alternates: { canonical: `/books/${seriesProduct.slug}` },
      robots: { index: false },
    };
  }

  return { title: "المجموعة غير موجودة | رفوف", robots: { index: false } };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const [{ homePage, settings, series, products }, categoryCatalog, { slug }] = await Promise.all([
    getStorefrontPageData(),
    getStoreCategoryCatalog(),
    params,
  ]);

  const category = findStoreCategoryBySlug(categoryCatalog.categories, slug);
  if (category) redirect(`/categories/${category.slug}`);

  const legacyCategory = findStoreCategoryById(categoryCatalog.categories, slug);
  if (legacyCategory) redirect(`/categories/${legacyCategory.slug}`);

  const collection = getStoreEditorialCollectionBySlug(homePage, slug);
  if (!collection) {
    const legacyCollection = getStoreEditorialCollectionById(homePage, slug);
    if (legacyCollection) redirect(`/collections/${legacyCollection.slug}`);

    const seriesProduct = series.find((item) => item.slug === slug)
      ?? series.find((item) => item.id === slug);
    if (seriesProduct) redirect(`/books/${seriesProduct.slug}`);
    notFound();
  }

  const booksById = new Map(homePage.books.map((book) => [book.id, book] as const));
  const books = collection.bookIds.flatMap((id) => {
    const book = booksById.get(id);
    return book ? [book] : [];
  });
  const navigation = getStoreNavigation(homePage.navigation, "editorial-collections");

  return (
    <StorefrontShell
      className="collection-storefront"
      settings={settings}
      products={products}
      navigation={navigation}
    >
      <CatalogProductsPage
        title={collection.title}
        description={collection.description}
        kindLabel="مجموعة تحريرية"
        parentLabel="المجموعات التحريرية"
        parentHref="/editorial-collections"
        products={books}
      />
    </StorefrontShell>
  );
}
