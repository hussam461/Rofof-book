import "../styles/checkout.css";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { CheckoutForm } from "@/components/checkout-form";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getHomePageData, getStorefrontSettings } from "@/lib/storefront/repository";

export const metadata: Metadata = {
  title: "إتمام الطلب | رفوف",
  description: "أدخل بيانات التوصيل وراجع الكتب في سلتك قبل إتمام الطلب.",
};

type CheckoutPageProps = {
  searchParams: Promise<{ buyNow?: string | string[]; quantity?: string | string[] }>;
};

export default async function CheckoutPage({ searchParams }: CheckoutPageProps) {
  const [homePage, settings] = await Promise.all([
    getHomePageData(),
    getStorefrontSettings(),
  ]);
  const navigation = getStoreNavigation(homePage.navigation);

  return (
    <StorefrontShell
      className="checkout-storefront"
      settings={settings}
      books={homePage.books}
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
            <CheckoutContents searchParams={searchParams} books={homePage.books} />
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
  books,
}: CheckoutPageProps & { books: Awaited<ReturnType<typeof getHomePageData>>["books"] }) {
  const query = await searchParams;
  const requestedBookId = typeof query.buyNow === "string" ? query.buyNow : null;
  const directBook = requestedBookId
    ? books.find((book) => book.id === requestedBookId)
    : undefined;
  const requestedQuantity = typeof query.quantity === "string" && /^\d+$/.test(query.quantity)
    ? Number(query.quantity)
    : 1;
  const quantity = Number.isInteger(requestedQuantity) && requestedQuantity > 0 ? requestedQuantity : 1;
  const directItem = directBook
    ? { bookId: directBook.id, quantity }
    : null;

  return (
    <CheckoutForm books={books} directItem={directItem} />
  );
}
