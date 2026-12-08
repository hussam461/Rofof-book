import Image from "next/image";
import { ArrowLeft, Sparkles } from "lucide-react";
import { BookShelf } from "@/components/book-shelf";
import { CategoriesCarousel } from "@/components/categories-carousel";
import { CatalogLinkCard } from "@/components/catalog-link-card";
import { FeaturedEditorialCollections } from "@/components/featured-editorial-collections";
import { StorefrontShell } from "@/components/storefront-shell";
import {
  getStoreCategoryCatalog,
  getStoreEditorialCollectionCatalog,
  getStoreProductCatalog,
  getStorefrontPageData,
} from "@/lib/storefront/repository";
import type { LiteraryGenreSectionContent, StoreBook } from "@/lib/storefront/types";

function LiteraryGenres({ section }: { section: LiteraryGenreSectionContent }) {
  return (
    <section className="literary-genres" id={section.id} aria-labelledby={`${section.id}-heading`}>
      <div className="shell">
        <div className="literary-genres-heading">
          <h2 id={`${section.id}-heading`}>{section.title} <em>{section.accent}</em></h2>
          <p>{section.description}</p>
        </div>
        <div className="category-grid">
          {section.genres.map((genre) => <CatalogLinkCard key={genre.id} item={genre} />)}
        </div>
      </div>
    </section>
  );
}

function resolveShelfBooks(bookIds: readonly string[], booksById: ReadonlyMap<string, StoreBook>) {
  return bookIds.flatMap((bookId) => {
    const book = booksById.get(bookId);
    return book ? [book] : [];
  });
}

export default async function Home() {
  const [{ homePage, settings }, categoryCatalog, editorialCollectionCatalog, products] = await Promise.all([
    getStorefrontPageData(),
    getStoreCategoryCatalog(),
    getStoreEditorialCollectionCatalog(),
    getStoreProductCatalog(),
  ]);
  const booksById = new Map(homePage.books.map((book) => [book.id, book] as const));
  const categorySection = {
    ...homePage.categorySection,
    categories: categoryCatalog.categories
      .filter(({ parentCategoryId }) => parentCategoryId === null)
      .map(({ id, slug, name, imageUrl, description }) => ({ id, slug, name, imageUrl, description })),
  };

  return (
    <StorefrontShell
      settings={settings}
      products={products}
      navigation={homePage.navigation}
    >
      <main>
        <section className="home-banner" aria-labelledby="banner-title">
          <div className="home-banner-art" role="img" aria-label={homePage.hero.imageAlt}>
            <Image src={homePage.hero.imageSrc} alt="" fill priority sizes="100vw" />
          </div>
          <div className="home-banner-content shell">
            <span className="banner-kicker"><Sparkles size={15} /> {homePage.hero.kicker}</span>
            <h1 id="banner-title">{homePage.hero.titlePrimary}<br /><em>{homePage.hero.titleAccent}</em></h1>
            <p>{homePage.hero.description}</p>
            <a className="banner-button" href={homePage.hero.actionHref}>{homePage.hero.actionLabel} <ArrowLeft size={17} /></a>
          </div>
        </section>

        {editorialCollectionCatalog.source === "database" && (
          <FeaturedEditorialCollections
            collections={editorialCollectionCatalog.collections.filter(
              (collection): collection is typeof collection & { imageUrl: string } => Boolean(collection.imageUrl),
            )}
          />
        )}

        {categorySection.categories.length > 0 && <CategoriesCarousel section={categorySection} />}
        {categoryCatalog.source === "demo" && <LiteraryGenres section={homePage.genreSection} />}

        {homePage.shelves.map(({ bookIds, ...section }) => (
          <BookShelf key={section.id} {...section} books={resolveShelfBooks(bookIds, booksById)} />
        ))}
      </main>
    </StorefrontShell>
  );
}
