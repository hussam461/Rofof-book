import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, Sparkles } from "lucide-react";
import { WishlistBookList } from "@/components/wishlist-book-list";
import { SiteFooter } from "@/components/site-footer";
import { StoreHeader } from "@/components/store-header";
import { getHomePageData, getStorefrontSettings } from "@/lib/storefront/repository";

export const metadata: Metadata = {
  title: "قائمة الرغبات | رفوف",
  description: "احتفظ بالكتب التي أعجبتك في قائمة رغباتك لتعود إليها متى شئت.",
};

export default async function WishlistPage() {
  const [homePage, settings] = await Promise.all([
    getHomePageData(),
    getStorefrontSettings(),
  ]);
  const navigation = homePage.navigation.map((item) => ({
    ...item,
    href: item.href.startsWith("#") ? `/${item.href}` : item.href,
    active: false,
  }));

  return (
    <div className="storefront collection-storefront wishlist-storefront">
      <div className="store-topbar">
        <div className="announcement">
          <Sparkles size={14} aria-hidden="true" />
          <span>{homePage.announcement}</span>
        </div>
        <StoreHeader brand={settings.brand} books={homePage.books} navigation={navigation} />
      </div>

      <main className="collection-main wishlist-main">
        <div className="shell collection-shell">
          <nav className="collection-breadcrumb" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <ChevronLeft size={15} aria-hidden="true" />
            <span aria-current="page">قائمة الرغبات</span>
          </nav>

          <header className="collection-heading">
            <span className="collection-kind">كتبك المحفوظة</span>
            <h1>قائمة الرغبات</h1>
            <p>اجمع الكتب التي أعجبتك في مكان واحد، لتعود إليها وتكمل رحلتك معها متى شئت.</p>
          </header>

          <WishlistBookList books={homePage.books} />
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
