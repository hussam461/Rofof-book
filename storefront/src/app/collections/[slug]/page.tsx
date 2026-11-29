import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CollectionBookList } from "@/components/collection-book-list";
import { SiteFooter } from "@/components/site-footer";
import { StoreHeader } from "@/components/store-header";
import { getStoreCollection, getStoreCollections } from "@/lib/storefront/collections";
import { getHomePageData, getStorefrontSettings } from "@/lib/storefront/repository";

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
  const [{ slug }, homePage] = await Promise.all([params, getHomePageData()]);
  const collection = getStoreCollection(homePage, slug);

  if (!collection) return { title: "القسم غير موجود | رفوف", robots: { index: false } };

  return {
    title: `${collection.title} | رفوف`,
    description: `${collection.description} تصفّح كتب ${collection.title} في متجر رفوف.`,
  };
}

function CollectionLoading() {
  return (
    <main className="collection-loading" aria-busy="true" aria-live="polite">
      <span className="collection-loading-indicator" aria-hidden="true" />
      <p>جارٍ تحميل الكتب...</p>
    </main>
  );
}

export default function CollectionPage({ params }: CollectionPageProps) {
  return (
    <Suspense fallback={<CollectionLoading />}>
      <CollectionPageContent params={params} />
    </Suspense>
  );
}

async function CollectionPageContent({ params }: CollectionPageProps) {
  const [{ slug }, homePage, settings] = await Promise.all([
    params,
    getHomePageData(),
    getStorefrontSettings(),
  ]);
  const collection = getStoreCollection(homePage, slug);

  if (!collection) notFound();

  const booksById = new Map(homePage.books.map((book) => [book.id, book] as const));
  const books = collection.bookIds.flatMap((id) => {
    const book = booksById.get(id);
    return book ? [book] : [];
  });
  const navigation = homePage.navigation.map((item) => ({
    ...item,
    href: item.href.startsWith("#") ? `/${item.href}` : item.href,
    active: false,
  }));
  const footerSettings = {
    ...settings,
    footer: {
      ...settings.footer,
      discoverHref: settings.footer.discoverHref.startsWith("#")
        ? `/${settings.footer.discoverHref}`
        : settings.footer.discoverHref,
    },
  };

  return (
    <div className="storefront collection-storefront">
      <div className="store-topbar">
        <div className="announcement"><Sparkles size={14} aria-hidden="true" /><span>{homePage.announcement}</span></div>
        <StoreHeader brand={settings.brand} books={homePage.books} navigation={navigation} />
      </div>

      <main className="collection-main">
        <div className="shell collection-shell">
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

          <CollectionBookList books={books} />
        </div>
      </main>

      <SiteFooter settings={footerSettings} />
    </div>
  );
}
