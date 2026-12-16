import "../../styles/book-detail.css";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { BookDetailDescription } from "@/components/book-detail-description";
import { ProductDetailActions } from "@/components/product-detail-actions";
import { BookBadge } from "@/components/book-badge";
import { BookPrice } from "@/components/book-price";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreCategories } from "@/lib/storefront/categories";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getHomePageData, getStoreCategoryCatalog, getStoreProductCatalog, getStorefrontPageData } from "@/lib/storefront/repository";
import type { StoreProduct } from "@/lib/storefront/types";

type BookDetailsPageProps = {
  params: Promise<{ slug: string }>;
};

function findProductBySlugOrLegacyId(products: readonly StoreProduct[], slug: string) {
  return products.find((product) => product.slug === slug)
    ?? products.find((product) => product.id === slug);
}

export async function generateStaticParams() {
  const products = await getStoreProductCatalog();
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: BookDetailsPageProps): Promise<Metadata> {
  const [{ slug }, products] = await Promise.all([params, getStoreProductCatalog()]);
  const product = findProductBySlugOrLegacyId(products, slug);

  if (!product) {
    return { title: "المنتج غير موجود | رفوف", robots: { index: false } };
  }

  return {
    title: `${product.title} | رفوف`,
    description: product.description ?? `تعرّف على ${product.productKind === "series" ? "حزمة" : "كتاب"} ${product.title}${product.author ? ` للكاتب ${product.author}` : ""} وسعره في متجر رفوف.`,
    alternates: { canonical: `/books/${product.slug}` },
    ...(product.id === slug && product.slug !== slug ? { robots: { index: false } } : {}),
  };
}

function BookDetailsLoading() {
  return (
    <div className="book-detail-loading" role="status" aria-live="polite">
      <span className="book-detail-loading-indicator" aria-hidden="true" />
      <span className="sr-only">جارٍ تحميل تفاصيل المنتج...</span>
    </div>
  );
}

export default function BookDetailsPage({ params }: BookDetailsPageProps) {
  return (
    <Suspense fallback={<BookDetailsLoading />}>
      <BookDetailsRoute params={params} />
    </Suspense>
  );
}

async function BookDetailsRoute({ params }: BookDetailsPageProps) {
  const [{ homePage, settings }, products, categoryCatalog] = await Promise.all([
    getStorefrontPageData(),
    getStoreProductCatalog(),
    getStoreCategoryCatalog(),
  ]);
  const navigation = getStoreNavigation(homePage.navigation);

  return (
    <StorefrontShell
      className="book-detail-storefront"
      settings={settings}
      products={products}
      navigation={navigation}
    >
      <main className="book-detail-main">
        <div className="shell book-detail-shell">
          <Suspense fallback={<BookDetailsLoading />}>
            <BookDetailsContent
              params={params}
              homePage={homePage}
              products={products}
              categories={categoryCatalog.categories}
            />
          </Suspense>
        </div>
      </main>
    </StorefrontShell>
  );
}

async function BookDetailsContent({
  params,
  homePage,
  products,
  categories,
}: BookDetailsPageProps & {
  homePage: Awaited<ReturnType<typeof getHomePageData>>;
  products: readonly StoreProduct[];
  categories: Awaited<ReturnType<typeof getStoreCategoryCatalog>>["categories"];
}) {
  const { slug } = await params;
  const book = findProductBySlugOrLegacyId(products, slug);

  if (!book) notFound();
  if (book.slug !== slug) redirect(`/books/${book.slug}`);

  const primaryCategory = categories.find((category) => book.categoryIds.includes(category.id))
    ?? getStoreCategories(homePage).find((category) => category.productIds.includes(book.id))
    ?? null;

  return (
    <>
      <nav className="book-detail-breadcrumb" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={15} aria-hidden="true" />
        {book.productKind === "series" ? (
          <>
            <Link href="/series">سلاسل الكتب</Link>
            <ChevronLeft size={15} aria-hidden="true" />
          </>
        ) : primaryCategory ? (
          <>
            <Link href={`/categories/${primaryCategory.slug}`}>{primaryCategory.name}</Link>
            <ChevronLeft size={15} aria-hidden="true" />
          </>
        ) : null}
        <span aria-current="page">{book.title}</span>
      </nav>

      <section className="book-detail-layout" aria-labelledby="book-detail-title">
        <div className="book-detail-artwork">
          <div className={`book-detail-cover-frame${book.coverImage ? " has-cover-image" : ""}`}>
            {book.coverImage ? (
              <Image
                src={book.coverImage}
                alt={`غلاف ${book.productKind === "series" ? "حزمة" : "كتاب"} ${book.title}`}
                fill
                priority
                sizes="(max-width: 700px) 78vw, 50vw"
              />
            ) : (
              <div className={`book-cover book-detail-fallback ${book.cover}`} role="img" aria-label={`غلاف ${book.productKind === "series" ? "حزمة" : "كتاب"} ${book.title}`}>
                <strong>
                  {(book.mark ?? book.title).split("\n").map((line, index) => (
                    <span key={`${index}-${line}`}>{line}</span>
                  ))}
                </strong>
              </div>
            )}
          </div>
        </div>

        <div className="book-detail-copy">
          <BookBadge label={book.badge} variant="details" />
          <h1 id="book-detail-title">{book.title}</h1>
          <BookPrice className="book-detail-price" price={book.price} compareAtPrice={book.compareAtPrice} variant="detail" />

          {book.author && (
            <p className="book-detail-author">
              {book.productKind === "series" ? `المؤلف: ${book.author}` : <>{book.title} <span aria-hidden="true">—</span> {book.author}</>}
            </p>
          )}

          {book.description && (
            <BookDetailDescription description={book.description} />
          )}

          <ProductDetailActions productId={book.id} title={book.title} isAvailable={book.isAvailable} />
          <p className="book-detail-order-note">الدفع عند الاستلام في المناطق المشمولة</p>
        </div>
      </section>
    </>
  );
}
