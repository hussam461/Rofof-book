import "../styles/collection-page.css";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { BookSeriesGrid } from "@/components/book-series-grid";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getStoreProductCatalog, getStorefrontPageData } from "@/lib/storefront/repository";

export const metadata: Metadata = {
  title: "سلاسل الكتب | رفوف",
  description: "تصفّح سلاسل الكتب المتاحة في متجر رفوف.",
};

export default async function SeriesPage() {
  const [{ homePage, settings }, products] = await Promise.all([
    getStorefrontPageData(),
    getStoreProductCatalog(),
  ]);
  const seriesProducts = products.filter((product) => product.productKind === "series");
  const navigation = getStoreNavigation(homePage.navigation, "series");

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
            <span aria-current="page">سلاسل الكتب</span>
          </nav>

          <header className="collection-heading">
            <span className="collection-kind">السلاسل</span>
            <h1>سلاسل الكتب</h1>
            <p>تصفّح السلاسل المتاحة كمنتجات مستقلة في المتجر.</p>
          </header>

          <BookSeriesGrid products={seriesProducts} />
        </div>
      </main>
    </StorefrontShell>
  );
}
