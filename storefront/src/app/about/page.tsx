import "../styles/collection-page.css";
import type { Metadata } from "next";
import { StorefrontShell } from "@/components/storefront-shell";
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
    <StorefrontShell
      className="collection-storefront"
      settings={settings}
      books={homePage.books}
      navigation={navigation}
    >
      <main className="collection-main" aria-labelledby="about-page-title">
        <h1 className="sr-only" id="about-page-title">من نحن</h1>
      </main>
    </StorefrontShell>
  );
}
