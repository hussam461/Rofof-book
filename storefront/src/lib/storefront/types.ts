type ProductPresentation = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  author: string | null;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  cover: string;
  mark: string | null;
  coverImage: string | null;
};

export type StoreBook = Omit<ProductPresentation, "description"> & {
  description?: string | null;
  categoryIds: readonly string[];
};

export type BookSeries = Omit<ProductPresentation, "description"> & { description: string };

export type StoreProduct = ProductPresentation & {
  productKind: "book" | "series";
  categoryIds: readonly string[];
  /** Demo products omit this and remain available; database products set it explicitly. */
  isAvailable?: boolean;
};

export type BrandIdentity = {
  name: string;
  wordmark: string;
  logoUrl: string | null;
};

export type NavigationIconKey = "house" | "layout-grid" | "book-open" | "trending-up" | "tag" | "circle-help";

export type CatalogLinkCardContent = {
  id: string;
  slug: string;
  name: string;
  /** Public URL or path of the uploaded catalog image. */
  imageUrl?: string | null;
  description?: string;
};

export type StoreCategory = CatalogLinkCardContent;
export type LiteraryGenre = CatalogLinkCardContent;

export type StoreNavigationLink = {
  id: string;
  label: string;
  href: string;
  iconKey: NavigationIconKey;
  active?: boolean;
  showChevron?: boolean;
};

export type HomeShelfDefinition = {
  id: string;
  slug: string;
  title: string;
  accent: string;
  description: string;
  bookIds: readonly string[];
  tone: string;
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

export type CategorySectionContent = {
  id: string;
  title: string;
  accent: string;
  description: string;
  categories: readonly StoreCategory[];
};

export type LiteraryGenreSectionContent = {
  id: string;
  title: string;
  accent: string;
  description: string;
  genres: readonly LiteraryGenre[];
};

export type HomePageData = {
  hero: HomeHeroContent;
  navigation: readonly StoreNavigationLink[];
  categorySection: CategorySectionContent;
  genreSection: LiteraryGenreSectionContent;
  shelves: readonly HomeShelfDefinition[];
  books: readonly StoreBook[];
};

export type FooterLink = {
  id: string;
  label: string;
  href: string | null;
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

export interface StorefrontRepository {
  getHomePageData(): Promise<HomePageData>;
  getBookSeries(): Promise<readonly BookSeries[]>;
  getStorefrontSettings(): Promise<StorefrontSettings>;
}
