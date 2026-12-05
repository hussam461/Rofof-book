import "../../styles/collection-page.css";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CollectionProductList } from "@/components/collection-product-list";
import { StorefrontShell } from "@/components/storefront-shell";
import { getStoreCollection, getStoreCollections } from "@/lib/storefront/collections";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getBookSeries, getHomePageData, getStorefrontPageData } from "@/lib/storefront/repository";

type CollectionPageProps = {
  params: Promise<{ slug: string }>;
};

const collectionKindLabels = {
  category: "قسم كتب",
  genre: "تصنيف أدبي",
  shelf: "مجموعة رفوف",
} as const;

export async function generateStaticParams() {
  const homePage = await getHomePageData();
  return getStoreCollections(homePage).map(({ id }) => ({ slug: id }));
}

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  const [{ slug }, homePage, series] = await Promise.all([params, getHomePageData(), getBookSeries()]);
  const seriesProduct = series.find((item) => item.id === slug);
  if (seriesProduct) return { title: `${seriesProduct.title} | رفوف`, description: seriesProduct.description };

  const collection = getStoreCollection(homePage, slug);

  if (!collection) return { title: "القسم غير موجود | رفوف", robots: { index: false } };

  return {
    title: `${collection.title} | رفوف`,
    description: `${collection.description} تصفّح كتب ${collection.title} في متجر رفوف.`,
  };
}

function CollectionLoading() {
  return (
    <div className="collection-loading" role="status" aria-busy="true" aria-live="polite">
      <span className="collection-loading-indicator" aria-hidden="true" />
      <p>جارٍ تحميل الكتب...</p>
    </div>
  );
}

export default async function CollectionPage({ params }: CollectionPageProps) {
  const { homePage, settings, series, products } = await getStorefrontPageData();
  const navigation = getStoreNavigation(homePage.navigation);
  const { slug } = await params;
  if (series.some((item) => item.id === slug)) redirect(`/books/${slug}`);

  return (
    <StorefrontShell
      className="collection-storefront"
      settings={settings}
      products={products}
      navigation={navigation}
    >
      <main className="collection-main">
        <div className="shell collection-shell">
          <Suspense fallback={<CollectionLoading />}>
            <CollectionPageContent params={params} homePage={homePage} />
          </Suspense>
        </div>
      </main>
    </StorefrontShell>
  );
}

async function CollectionPageContent({
  params,
  homePage,
}: CollectionPageProps & {
  homePage: Awaited<ReturnType<typeof getHomePageData>>;
}) {
  const { slug } = await params;
  const collection = getStoreCollection(homePage, slug);

  if (!collection) notFound();

  const booksById = new Map(homePage.books.map((book) => [book.id, book] as const));
  const books = collection.bookIds.flatMap((id) => {
    const book = booksById.get(id);
    return book ? [book] : [];
  });
  return (
    <>
      <nav className="collection-breadcrumb" aria-label="مسار التنقل">
        <Link href="/">الرئيسية</Link>
        <ChevronLeft size={15} aria-hidden="true" />
        <Link href="/#categories">أقسام الكتب</Link>
        <ChevronLeft size={15} aria-hidden="true" />
        <span aria-current="page">{collection.title}</span>
      </nav>

      <header className="collection-heading">
        <span className="collection-kind">{collectionKindLabels[collection.kind]}</span>
        <h1>{collection.title}</h1>
        <p>{collection.description}</p>
      </header>

      <CollectionProductList
        products={books}
        itemLabel={{ singular: "كتاب", plural: "كتب" }}
        emptyState={{ title: "لا توجد كتب في هذا القسم", description: "لم تُضف كتب إلى هذا القسم بعد." }}
      />
    </>
  );
}
