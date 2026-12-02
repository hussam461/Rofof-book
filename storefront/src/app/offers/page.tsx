import "../styles/collection-page.css";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, Sparkles } from "lucide-react";
import { CollectionBookList } from "@/components/collection-book-list";
import { SiteFooter } from "@/components/site-footer";
import { StoreHeader } from "@/components/store-header";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getHomePageData, getStorefrontSettings } from "@/lib/storefront/repository";

export const metadata: Metadata = {
  title: "عروض وخصومات | رفوف",
  description: "تصفح الكتب المخفضة في متجر رفوف، مع عرض السعر الحالي والسعر السابق لكل كتاب.",
};

export default async function OffersPage() {
  const [homePage, settings] = await Promise.all([
    getHomePageData(),
    getStorefrontSettings(),
  ]);
  const discountedBooks = homePage.books.filter(
    (book) => book.compareAtPrice !== null && book.compareAtPrice > book.price,
  );
  const navigation = getStoreNavigation(homePage.navigation, "offers");

  return (
    <div className="storefront collection-storefront">
      <div className="store-topbar">
        <div className="announcement">
          <Sparkles size={14} aria-hidden="true" />
          <span>{homePage.announcement}</span>
        </div>
        <StoreHeader brand={settings.brand} books={homePage.books} navigation={navigation} />
      </div>

      <main className="collection-main">
        <div className="shell collection-shell">
          <nav className="collection-breadcrumb" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <ChevronLeft size={15} aria-hidden="true" />
            <span aria-current="page">عروض وخصومات</span>
          </nav>

          <header className="collection-heading">
            <span className="collection-kind">فرص قراءة مميزة</span>
            <h1>عروض وخصومات</h1>
            <p>اكتشف الكتب التي انخفض سعرها عن السعر السابق، وتصفّح السعر الحالي بوضوح.</p>
          </header>

          <CollectionBookList books={discountedBooks} />
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
