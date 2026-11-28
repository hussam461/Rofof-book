export type StoreBook = {
  id: string;
  title: string;
  author: string | null;
  price: number;
  compareAtPrice: number | null;
  badge: string | null;
  cover: string;
  mark: string | null;
  coverImage: string | null;
};

export type BrandIdentity = {
  name: string;
  wordmark: string;
  logoUrl: string | null;
};

export type CategoryIconKey =
  | "book-heart"
  | "baby"
  | "brain"
  | "scroll-text"
  | "flask-conical"
  | "landmark"
  | "badge-check"
  | "library-big"
  | "book-open-text"
  | "briefcase-business"
  | "sprout"
  | "feather";

export type NavigationIconKey = "house" | "layout-grid" | "trending-up" | "tag" | "circle-help";

export type StoreCategory = {
  id: string;
  name: string;
  iconKey: CategoryIconKey;
  href: string;
};

export type LiteraryGenre = {
  id: string;
  name: string;
  iconKey: CategoryIconKey;
  tone: string;
};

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
  announcement: string;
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
  discoverLabel: string;
  discoverHref: string;
  sections: readonly FooterSection[];
  note: string;
  copyright: string;
  tagline: string;
};

export type StorefrontSettings = {
  brand: BrandIdentity;
  footer: FooterContent;
};

export interface StorefrontRepository {
  getHomePageData(): Promise<HomePageData>;
  getStorefrontSettings(): Promise<StorefrontSettings>;
}
