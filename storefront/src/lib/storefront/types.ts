type ProductPresentation = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  author: string | null;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  coverImage: string;
};

export type StoreProduct = ProductPresentation & {
  productKind: "book" | "series";
  categoryIds: readonly string[];
  isAvailable: boolean;
};

export type BrandIdentity = {
  name: string;
  wordmark: string;
  logoUrl: string | null;
};

export type NavigationIconKey = "house" | "layout-grid" | "book-open" | "tag" | "circle-help";

export type CatalogLinkCardContent = {
  id: string;
  slug: string;
  name: string;
  /** Public URL or path of the uploaded catalog image. */
  imageUrl?: string | null;
  description?: string;
};

export type StoreNavigationLink = {
  id: string;
  label: string;
  href: string;
  iconKey: NavigationIconKey;
  active?: boolean;
  showChevron?: boolean;
};

export type HomeHeroContent = {
  kicker: string;
  titlePrimary: string;
  titleAccent: string;
  description: string;
  actionLabel: string;
  actionHref: string;
  imageSrc: string;
  imageAlt: string;
};

export type StorefrontConfig = {
  hero: HomeHeroContent;
  navigation: readonly StoreNavigationLink[];
};

export type FooterLink = {
  id: string;
  label: string;
  href: string;
};

export type FooterSection = {
  id: string;
  title: string;
  items: readonly FooterLink[];
};

export type FooterContent = {
  brandDescription: string;
  sections: readonly FooterSection[];
  note: string;
  copyright: string;
  tagline: string;
};

export type AnnouncementBarSettings = {
  isEnabled: boolean;
  messages: readonly string[];
};

export type StorefrontSettings = {
  announcementBar: AnnouncementBarSettings;
  brand: BrandIdentity;
  footer: FooterContent;
};
