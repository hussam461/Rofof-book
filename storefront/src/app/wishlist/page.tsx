import "../styles/collection-page.css";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { WishlistBookList } from "@/components/wishlist-book-list";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreNavigation } from "@/lib/storefront/navigation";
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
  const navigation = getStoreNavigation(homePage.navigation);

  return (
    <StorefrontShell
      className="collection-storefront wishlist-storefront"
      settings={settings}
      books={homePage.books}
      navigation={navigation}
    >
      <main className="collection-main wishlist-main">
        <div className="shell collection-shell">
          <nav className="collection-breadcrumb" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <ChevronLeft size={15} aria-hidden="true" />
            <span aria-current="page">قائمة الرغبات</span>
          </nav>

          <WishlistBookList books={homePage.books} />
        </div>
      </main>
    </StorefrontShell>
  );
}
