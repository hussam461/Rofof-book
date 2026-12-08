import "../../styles/collection-page.css";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { StorefrontShell } from "@/components/storefront-shell";
import { CatalogProductsPage } from "@/components/catalog-products-page";
import { findStoreCategoryById, findStoreCategoryBySlug } from "@/lib/storefront/categories";
import {
  findStoreEditorialCollectionById,
  findStoreEditorialCollectionBySlug,
} from "@/lib/storefront/editorial-collections";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import {
  getStoreCategoryCatalog,
  getStoreEditorialCollectionCatalog,
  getStoreProductCatalog,
  getStorefrontPageData,
} from "@/lib/storefront/repository";

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

function resolveSeriesProduct(products: Awaited<ReturnType<typeof getStoreProductCatalog>>, slugOrId: string) {
  return products.find((product) => product.productKind === "series" && product.slug === slugOrId)
    ?? products.find((product) => product.productKind === "series" && product.id === slugOrId);
}

export async function generateStaticParams() {
  const [categoryCatalog, editorialCollectionCatalog, products] = await Promise.all([
    getStoreCategoryCatalog(),
    getStoreEditorialCollectionCatalog(),
    getStoreProductCatalog(),
  ]);
  const slugs = [
    ...categoryCatalog.categories.flatMap(({ id, slug }) => [slug, id]),
    ...editorialCollectionCatalog.collections.flatMap(({ id, slug }) => [slug, id]),
    ...products.filter(({ productKind }) => productKind === "series").flatMap(({ id, slug }) => [slug, id]),
  ];

  return [...new Set(slugs)].map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const [{ slug }, categoryCatalog, editorialCollectionCatalog, products] = await Promise.all([
    params,
    getStoreCategoryCatalog(),
    getStoreEditorialCollectionCatalog(),
    getStoreProductCatalog(),
  ]);
  const category = findStoreCategoryBySlug(categoryCatalog.categories, slug)
    ?? findStoreCategoryById(categoryCatalog.categories, slug);

  if (category) {
    return {
      title: `${category.name} | رفوف`,
      alternates: { canonical: `/categories/${category.slug}` },
      robots: { index: false },
    };
  }

  const collection = findStoreEditorialCollectionBySlug(editorialCollectionCatalog.collections, slug)
    ?? findStoreEditorialCollectionById(editorialCollectionCatalog.collections, slug);

  if (collection) {
    return {
      title: `${collection.title} | رفوف`,
      description: `${collection.description} تصفّح كتب ${collection.title} في متجر رفوف.`,
      alternates: { canonical: `/collections/${collection.slug}` },
      ...(collection.id === slug ? { robots: { index: false } } : {}),
    };
  }

  const seriesProduct = resolveSeriesProduct(products, slug);
  if (seriesProduct) {
    return {
      title: `${seriesProduct.title} | رفوف`,
      description: seriesProduct.description ?? undefined,
      alternates: { canonical: `/books/${seriesProduct.slug}` },
      robots: { index: false },
    };
  }

  return { title: "المجموعة غير موجودة | رفوف", robots: { index: false } };
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const [{ homePage, settings }, categoryCatalog, editorialCollectionCatalog, products, { slug }] = await Promise.all([
    getStorefrontPageData(),
    getStoreCategoryCatalog(),
    getStoreEditorialCollectionCatalog(),
    getStoreProductCatalog(),
    params,
  ]);

  const category = findStoreCategoryBySlug(categoryCatalog.categories, slug);
  if (category) redirect(`/categories/${category.slug}`);

  const legacyCategory = findStoreCategoryById(categoryCatalog.categories, slug);
  if (legacyCategory) redirect(`/categories/${legacyCategory.slug}`);

  const collection = findStoreEditorialCollectionBySlug(editorialCollectionCatalog.collections, slug);
  if (!collection) {
    const legacyCollection = findStoreEditorialCollectionById(editorialCollectionCatalog.collections, slug);
    if (legacyCollection) redirect(`/collections/${legacyCollection.slug}`);

    const seriesProduct = resolveSeriesProduct(products, slug);
    if (seriesProduct) redirect(`/books/${seriesProduct.slug}`);
    notFound();
  }

  const productsById = new Map(products.map((product) => [product.id, product] as const));
  const collectionProducts = collection.productIds.flatMap((id) => {
    const product = productsById.get(id);
    return product ? [product] : [];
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
        products={collectionProducts}
      />
    </StorefrontShell>
  );
}
