import "../styles/collection-page.css";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft } from "lucide-react";
import { BookSeriesGrid } from "@/components/book-series-grid";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getStorefrontPageData } from "@/lib/storefront/repository";

export const metadata: Metadata = {
  title: "السلاسل والمجموعات | رفوف",
  description: "اكتشف سلاسل الروايات ومجموعات الكتب في متجر رفوف.",
};

export default async function CollectionsPage() {
  const { homePage, settings, products } = await getStorefrontPageData();
  const seriesProducts = products.filter((product) => product.productKind === "series");
  const navigation = getStoreNavigation(homePage.navigation, "collections");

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
            <span aria-current="page">السلاسل والمجموعات</span>
          </nav>

          <header className="collection-heading">
            <span className="collection-kind">مجموعات الكتب</span>
            <h1>السلاسل والمجموعات</h1>
            <p>تصفّح مجموعات الكتب وسلاسلها.</p>
          </header>

          <BookSeriesGrid products={seriesProducts} />
        </div>
      </main>
    </StorefrontShell>
  );
}
