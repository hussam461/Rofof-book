import Image from "next/image";
import { ArrowLeft, Sparkles } from "lucide-react";
import { BookShelf } from "@/components/book-shelf";
import { CategoriesCarousel } from "@/components/categories-carousel";
import { CategoryGroups } from "@/components/category-groups";
import { CatalogLinkCard } from "@/components/catalog-link-card";
import { FeaturedEditorialCollections } from "@/components/featured-editorial-collections";
import { StorefrontShell } from "@/components/storefront-shell";
import { buildHomepageLayout } from "@/lib/storefront/homepage-layout";
import {
  getStoreCategoryCatalog,
  getStoreEditorialCollectionCatalog,
  getStoreProductCatalog,
  getStorefrontHomepageSections,
  getStorefrontPageData,
} from "@/lib/storefront/repository";
import type { LiteraryGenreSectionContent } from "@/lib/storefront/types";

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

export default async function Home() {
  const [{ homePage, settings }, categoryCatalog, editorialCollectionCatalog, homepageSections, products] = await Promise.all([
    getStorefrontPageData(),
    getStoreCategoryCatalog(),
    getStoreEditorialCollectionCatalog(),
    getStorefrontHomepageSections(),
    getStoreProductCatalog(),
  ]);
  const homepageLayout = categoryCatalog.source === "database" || editorialCollectionCatalog.source === "database"
    ? buildHomepageLayout(
        homepageSections,
        categoryCatalog.source === "database" ? categoryCatalog.categories : [],
        editorialCollectionCatalog.source === "database" ? editorialCollectionCatalog.collections : [],
        products,
      )
    : [];
  const productsById = new Map(products.map((product) => [product.id, product] as const));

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

        {categoryCatalog.source === "database" ? (
          homepageLayout.map((block) => {
            if (block.type === "category_groups") return <CategoryGroups key={block.id} groups={block.groups} />;
            if (block.type === "category_shelf") return <BookShelf key={block.id} {...block.shelf} />;
            return <FeaturedEditorialCollections key={block.id} collections={block.collections} />;
          })
        ) : (
          <>
            {homepageLayout.flatMap((block) => block.type === "editorial_collections"
              ? [<FeaturedEditorialCollections key={block.id} collections={block.collections} />]
              : [])}
            {homePage.categorySection.categories.length > 0 && <CategoriesCarousel section={homePage.categorySection} />}
            <LiteraryGenres section={homePage.genreSection} />
          </>
        )}

        {categoryCatalog.source === "demo" && homePage.shelves.map(({ bookIds, ...section }) => (
          <BookShelf
            key={section.id}
            {...section}
            books={bookIds.flatMap((id) => {
              const product = productsById.get(id);
              return product ? [product] : [];
            })}
          />
        ))}
      </main>
    </StorefrontShell>
  );
}
