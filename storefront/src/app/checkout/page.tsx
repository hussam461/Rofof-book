import "../styles/checkout.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { CheckoutForm } from "@/components/checkout-form";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getStoreProductCatalog, getStorefrontPageData } from "@/lib/storefront/repository";
import type { StoreProduct } from "@/lib/storefront/types";

export const metadata: Metadata = {
  title: "إتمام الطلب | رفوف",
  description: "أدخل بيانات التوصيل وراجع المنتجات في سلتك قبل إتمام الطلب.",
};

type CheckoutPageProps = {
  searchParams: Promise<{ buyNow?: string | string[]; quantity?: string | string[] }>;
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const [{ homePage, settings }, products] = await Promise.all([
    getStorefrontPageData(),
    getStoreProductCatalog(),
  ]);
  const navigation = getStoreNavigation(homePage.navigation);

  return (
    <StorefrontShell
      className="checkout-storefront"
      settings={settings}
      products={products}
      navigation={navigation}
      showAnnouncementBar={false}
    >
      <main className="checkout-main">
        <div className="checkout-shell">
          <nav className="checkout-breadcrumb" aria-label="مسار الصفحة">
            <Link href="/">الرئيسية</Link>
            <ArrowLeft size={14} aria-hidden="true" />
            <span aria-current="page">إتمام الطلب</span>
          </nav>
          <Suspense fallback={<CheckoutLoading />}>
            <CheckoutContents searchParams={searchParams} products={products} />
          </Suspense>
        </div>
      </main>
    </StorefrontShell>
  );
}

function CheckoutLoading() {
  return (
    <div className="checkout-loading" role="status" aria-live="polite">
      <span className="checkout-loading-indicator" aria-hidden="true" />
      <span>جارٍ تجهيز طلبك...</span>
    </div>
  );
}

async function CheckoutContents({
  searchParams,
  products,
}: CheckoutPageProps & { products: readonly StoreProduct[] }) {
  const query = await searchParams;
  const requestedBookId = typeof query.buyNow === "string" ? query.buyNow : null;
  const directProduct = requestedBookId
    ? products.find((product) => product.id === requestedBookId)
    : undefined;
  const requestedQuantity = typeof query.quantity === "string" && /^\d+$/.test(query.quantity)
    ? Number(query.quantity)
    : 1;
  const quantity = Number.isInteger(requestedQuantity) && requestedQuantity > 0 ? requestedQuantity : 1;
  const directItem = directProduct
    ? { productId: directProduct.id, quantity }
    : null;

  return (
    <CheckoutForm products={products} directItem={directItem} />
  );
}
