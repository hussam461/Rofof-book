import Image from "next/image";
import { ArrowLeft, Sparkles } from "lucide-react";
import { BookShelf } from "@/components/book-shelf";
import { CategoryGroups } from "@/components/category-groups";
import { FeaturedEditorialCollections } from "@/components/featured-editorial-collections";
import { StorefrontShell } from "@/components/storefront-shell";
import { buildHomepageLayout } from "@/lib/storefront/homepage-layout";
import {
  getStoreCategoryCatalog,
  getStoreEditorialCollectionCatalog,
  getStorefrontHomepageSections,
  getStorefrontPageData,
} from "@/lib/storefront/repository";

export default async function Home() {
  const [{ config, settings, products }, categories, editorialCollections, homepageSections] = await Promise.all([
    getStorefrontPageData(),
    getStoreCategoryCatalog(),
    getStoreEditorialCollectionCatalog(),
    getStorefrontHomepageSections(),
  ]);
  const homepageLayout = buildHomepageLayout(homepageSections, categories, editorialCollections, products);

  return (
    <StorefrontShell
      settings={settings}
      products={products}
      navigation={config.navigation}
    >
      <main>
        <section className="home-banner" aria-labelledby="banner-title">
          <div className="home-banner-art" role="img" aria-label={config.hero.imageAlt}>
            <Image src={config.hero.imageSrc} alt="" fill priority sizes="100vw" />
          </div>
          <div className="home-banner-content shell">
            <span className="banner-kicker"><Sparkles size={15} /> {config.hero.kicker}</span>
            <h1 id="banner-title">{config.hero.titlePrimary}<br /><em>{config.hero.titleAccent}</em></h1>
            <p>{config.hero.description}</p>
            <a className="banner-button" href={config.hero.actionHref}>{config.hero.actionLabel} <ArrowLeft size={17} /></a>
          </div>
        </section>

        <div id="catalog">
          {homepageLayout.map((block) => {
            if (block.type === "category_groups") return <CategoryGroups key={block.id} groups={block.groups} />;
            if (block.type === "category_shelf") return <BookShelf key={block.id} {...block.shelf} />;
            return <FeaturedEditorialCollections key={block.id} collections={block.collections} />;
          })}
        </div>
      </main>
    </StorefrontShell>
  );
}
