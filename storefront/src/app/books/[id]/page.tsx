import "../../styles/book-detail.css";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronLeft, Sparkles } from "lucide-react";
import { BookDetailDescription } from "@/components/book-detail-description";
import { BookDetailActions } from "@/components/book-detail-actions";
import { BookBadge } from "@/components/book-badge";
import { BookPrice } from "@/components/book-price";
import { SiteFooter } from "@/components/site-footer";
import { StoreHeader } from "@/components/store-header";
import { getStoreCollections } from "@/lib/storefront/collections";
import { getHomePageData, getStorefrontSettings } from "@/lib/storefront/repository";

type BookDetailsPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateStaticParams() {
  const homePage = await getHomePageData();
  return homePage.books.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: BookDetailsPageProps): Promise<Metadata> {
  const [{ id }, homePage] = await Promise.all([params, getHomePageData()]);
  const book = homePage.books.find((item) => item.id === id);

  if (!book) {
    return { title: "الكتاب غير موجود | رفوف", robots: { index: false } };
  }

  return {
    title: `${book.title} | رفوف`,
    description: book.description ?? `تعرّف على كتاب ${book.title}${book.author ? ` للكاتب ${book.author}` : ""} وسعره في متجر رفوف.`,
  };
}

function BookDetailsLoading() {
  return (
    <div className="book-detail-loading" role="status" aria-live="polite">
      <span className="book-detail-loading-indicator" aria-hidden="true" />
      <span className="sr-only">جارٍ تحميل تفاصيل الكتاب...</span>
    </div>
  );
}

export default async function BookDetailsPage({ params }: BookDetailsPageProps) {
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
    <div className="storefront book-detail-storefront">
      <div className="store-topbar">
        <div className="announcement">
          <Sparkles size={14} aria-hidden="true" />
          <span>{homePage.announcement}</span>
        </div>
        <StoreHeader brand={settings.brand} books={homePage.books} navigation={navigation} />
      </div>

      <main className="book-detail-main">
        <div className="shell book-detail-shell">
          <Suspense fallback={<BookDetailsLoading />}>
            <BookDetailsContent params={params} homePage={homePage} />
          </Suspense>
        </div>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}

async function BookDetailsContent({
  params,
  homePage,
}: BookDetailsPageProps & { homePage: Awaited<ReturnType<typeof getHomePageData>> }) {
  const { id } = await params;
  const book = homePage.books.find((item) => item.id === id);

  if (!book) notFound();

  const collections = getStoreCollections(homePage).filter(
    (collection) => collection.kind !== "shelf" && book.collectionIds.includes(collection.id),
  );
  const primaryCollection = collections[0] ?? null;

  return (
    <>
      <nav className="book-detail-breadcrumb" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={15} aria-hidden="true" />
        {primaryCollection ? (
          <>
            <Link href={`/collections/${primaryCollection.id}`}>{primaryCollection.title}</Link>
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
                alt={`غلاف كتاب ${book.title}`}
                fill
                priority
                sizes="(max-width: 700px) 78vw, 50vw"
              />
            ) : (
              <div className={`book-cover book-detail-fallback ${book.cover}`} role="img" aria-label={`غلاف كتاب ${book.title}`}>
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
          <BookPrice className="book-detail-price" price={book.price} compareAtPrice={book.compareAtPrice} />

          {book.author && (
            <p className="book-detail-author">
              {book.title} <span aria-hidden="true">—</span> {book.author}
            </p>
          )}

          {book.description && (
            <BookDetailDescription description={book.description} />
          )}

          <BookDetailActions bookId={book.id} title={book.title} />
          <p className="book-detail-order-note">الدفع عند الاستلام في المناطق المشمولة</p>
        </div>
      </section>
    </>
  );
}
