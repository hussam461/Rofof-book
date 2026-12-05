import "../styles/collection-page.css";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { CollectionProductList } from "@/components/collection-product-list";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getStorefrontPageData } from "@/lib/storefront/repository";

export const metadata: Metadata = {
  title: "عروض وخصومات | رفوف",
  description: "تصفح الكتب المخفضة في متجر رفوف، مع عرض السعر الحالي والسعر السابق لكل كتاب.",
};

export default async function OffersPage() {
  const { homePage, settings, products } = await getStorefrontPageData();
  const discountedProducts = products.filter(
    (product) => product.compareAtPrice !== null && product.compareAtPrice > product.price,
  );
  const navigation = getStoreNavigation(homePage.navigation, "offers");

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
            <span aria-current="page">عروض وخصومات</span>
          </nav>

          <header className="collection-heading">
            <span className="collection-kind">فرص قراءة مميزة</span>
            <h1>عروض وخصومات</h1>
            <p>اكتشف الكتب التي انخفض سعرها عن السعر السابق، وتصفّح السعر الحالي بوضوح.</p>
          </header>

          <CollectionProductList products={discountedProducts} />
        </div>
      </main>
    </StorefrontShell>
  );
}
