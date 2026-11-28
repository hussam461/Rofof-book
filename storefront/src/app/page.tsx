import Image from "next/image";
import { ArrowLeft, Sparkles } from "lucide-react";
import { BookShelf } from "@/components/book-shelf";
import { CartAddedToast } from "@/components/cart-added-toast";
import { CategoriesCarousel } from "@/components/categories-carousel";
import { SiteFooter } from "@/components/site-footer";
import { StoreHeader } from "@/components/store-header";
import { categoryIconMap } from "@/lib/storefront/icon-registry";
import { getHomePageData, getStorefrontSettings } from "@/lib/storefront/repository";
import type { LiteraryGenreSectionContent, StoreBook } from "@/lib/storefront/types";

function LiteraryGenres({ section }: { section: LiteraryGenreSectionContent }) {
  return (
    <section className="literary-genres" id={section.id} aria-labelledby={`${section.id}-heading`}>
      <div className="shell">
        <div className="literary-genres-heading">
          <h2 id={`${section.id}-heading`}>{section.title} <em>{section.accent}</em></h2>
          <p>{section.description}</p>
        </div>
        <div className="literary-genres-grid">
          {section.genres.map((genre) => {
            const Icon = categoryIconMap[genre.iconKey];
            return (
              <a className="literary-genre" href="#literary-picks" key={genre.id} aria-label={`تصفح ${genre.name}`}>
                <span className={`literary-genre-medallion ${genre.tone}`}><Icon size={47} strokeWidth={1.35} aria-hidden="true" /></span>
                <span className="literary-genre-bottom">
                  <span className="literary-genre-name">{genre.name}</span>
                  <span className="literary-genre-arrow"><ArrowLeft size={14} aria-hidden="true" /></span>
                </span>
              </a>
            );
          })}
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
  const [homePage, settings] = await Promise.all([
    getHomePageData(),
    getStorefrontSettings(),
  ]);
  const booksById = new Map(homePage.books.map((book) => [book.id, book] as const));

  return (
    <div className="storefront">
      <div className="store-topbar">
        <div className="announcement"><Sparkles size={14} aria-hidden="true" /><span>{homePage.announcement}</span></div>
        <StoreHeader brand={settings.brand} books={homePage.books} navigation={homePage.navigation} />
      </div>
      <CartAddedToast books={homePage.books} />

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

        <CategoriesCarousel section={homePage.categorySection} />
        <LiteraryGenres section={homePage.genreSection} />

        {homePage.shelves.map(({ bookIds, ...section }) => (
          <BookShelf key={section.id} {...section} books={resolveShelfBooks(bookIds, booksById)} />
        ))}
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}