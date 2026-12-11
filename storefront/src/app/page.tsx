import Image from "next/image";
import { ArrowLeft, Sparkles } from "lucide-react";
import { BookShelf } from "@/components/book-shelf";
import { CategoriesCarousel } from "@/components/categories-carousel";
import { CategoryGroups } from "@/components/category-groups";
import { CatalogLinkCard } from "@/components/catalog-link-card";
import { FeaturedEditorialCollections } from "@/components/featured-editorial-collections";
import { StorefrontShell } from "@/components/storefront-shell";
import {
  getStoreCategoryCatalog,
  getStoreEditorialCollectionCatalog,
  getStoreProductCatalog,
  getStorefrontPageData,
} from "@/lib/storefront/repository";
import type { LiteraryGenreSectionContent, StoreProduct } from "@/lib/storefront/types";

const categoryShelfTones = ["shelf-section--ivory", "shelf-section--sage", "shelf-section--cream"] as const;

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

function resolveShelfBooks(bookIds: readonly string[], booksById: ReadonlyMap<string, StoreProduct>) {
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
  const rootCategories = categoryCatalog.categories.filter(({ parentCategoryId }) => parentCategoryId === null);
  const childrenByParentId = new Map<string, typeof categoryCatalog.categories>();

  for (const category of categoryCatalog.categories) {
    if (!category.parentCategoryId) continue;
    const children = childrenByParentId.get(category.parentCategoryId) ?? [];
    children.push(category);
    childrenByParentId.set(category.parentCategoryId, children);
  }

  const categoryGroups = rootCategories.flatMap((category) => {
    const children = childrenByParentId.get(category.id) ?? [];
    if (children.length === 0) return [];

    return [{
      id: category.id,
      slug: category.slug,
      name: category.name,
      children: children.map(({ id, slug, name, imageUrl }) => ({ id, slug, name, imageUrl })),
    }];
  });
  const groupedRootIds = new Set(categoryGroups.map(({ id }) => id));
  const categorySection = {
    ...homePage.categorySection,
    categories: rootCategories
      .filter(({ id }) => !groupedRootIds.has(id))
      .map(({ id, slug, name, imageUrl, description }) => ({ id, slug, name, imageUrl, description })),
  };
  const productsById = new Map(products.map((product) => [product.id, product] as const));
  const databaseCategoryShelves = categoryCatalog.source === "database"
    ? rootCategories.flatMap((category, index) => {
        if ((childrenByParentId.get(category.id)?.length ?? 0) > 0) return [];

        const books = resolveShelfBooks(category.productIds, productsById);
        if (books.length === 0) return [];

        return [{
          id: `category-${category.id}`,
          slug: category.slug,
          title: category.name,
          books,
          tone: categoryShelfTones[index % categoryShelfTones.length],
          viewAllHref: `/categories/${category.slug}`,
        }];
      })
    : [];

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

        {categoryCatalog.source === "database" ? (
          <div id={categorySection.id}>
            <CategoryGroups groups={categoryGroups} />
            {databaseCategoryShelves.map((shelf) => <BookShelf key={shelf.id} {...shelf} />)}
          </div>
        ) : (
          <>
            {categorySection.categories.length > 0 && <CategoriesCarousel section={categorySection} />}
            <LiteraryGenres section={homePage.genreSection} />
          </>
        )}

        {categoryCatalog.source === "demo" && homePage.shelves.map(({ bookIds, ...section }) => (
          <BookShelf key={section.id} {...section} books={resolveShelfBooks(bookIds, productsById)} />
        ))}
      </main>
    </StorefrontShell>
  );
}
