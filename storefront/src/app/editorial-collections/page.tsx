import "../styles/collection-page.css";

import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { CatalogLinkCard } from "@/components/catalog-link-card";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getStoreEditorialCollectionCatalog, getStoreProductCatalog, getStorefrontPageData } from "@/lib/storefront/repository";

export const metadata: Metadata = {
  title: "المجموعات التحريرية | رفوف",
  description: "اكتشف قوائم الكتب المختارة بعناية في متجر رفوف.",
};

export default async function EditorialCollectionsPage() {
  const [{ homePage, settings }, editorialCollectionCatalog, products] = await Promise.all([
    getStorefrontPageData(),
    getStoreEditorialCollectionCatalog(),
    getStoreProductCatalog(),
  ]);
  const { collections } = editorialCollectionCatalog;
  const navigation = getStoreNavigation(homePage.navigation, "editorial-collections");

  return (
    <StorefrontShell
      className="collection-storefront"
      settings={settings}
      products={products}
      navigation={navigation}
    >
      <main className="collection-main">
        <div className="shell collection-shell">
          <nav className="collection-breadcrumb" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <ChevronLeft size={15} aria-hidden="true" />
            <span aria-current="page">المجموعات التحريرية</span>
          </nav>

          <header className="collection-heading">
            <span className="collection-kind">اختيارات رفوف</span>
            <h1>المجموعات التحريرية</h1>
            <p>قوائم كتب جُمعت حول موضوعات واهتمامات قرائية مختلفة.</p>
          </header>

          <div className="editorial-collections-grid">
            {collections.map((collection) => (
              <CatalogLinkCard
                key={collection.id}
                variant="editorial"
                item={{
                  id: collection.id,
                  slug: collection.slug,
                  name: collection.title,
                  description: collection.description,
                  imageUrl: collection.imageUrl,
                }}
              />
            ))}
          </div>
        </div>
      </main>
    </StorefrontShell>
  );
}
