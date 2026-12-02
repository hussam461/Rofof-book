import "../styles/collection-page.css";
import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { StoreHeader } from "@/components/store-header";
import { getStoreNavigation } from "@/lib/storefront/navigation";
import { getHomePageData, getStorefrontSettings } from "@/lib/storefront/repository";

export const metadata: Metadata = {
  title: "من نحن | رفوف",
  description: "معلومات عن متجر رفوف.",
};

export default async function AboutPage() {
  const [homePage, settings] = await Promise.all([
    getHomePageData(),
    getStorefrontSettings(),
  ]);
  const navigation = getStoreNavigation(homePage.navigation, "about");

  return (
    <div className="storefront collection-storefront">
      <div className="store-topbar">
        <div className="announcement">
          <Sparkles size={14} aria-hidden="true" />
          <span>{homePage.announcement}</span>
        </div>
        <StoreHeader brand={settings.brand} books={homePage.books} navigation={navigation} />
      </div>

      <main className="collection-main" aria-labelledby="about-page-title">
        <h1 className="sr-only" id="about-page-title">من نحن</h1>
      </main>

      <SiteFooter settings={settings} />
    </div>
  );
}
