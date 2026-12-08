import type { BookSeries } from "@/lib/storefront/types";

export const demoBookSeries: readonly BookSeries[] = [
  {
    id: "ardh-zikola",
    slug: "thulathiyat-ardh-zikola",
    title: "ثلاثية أرض زيكولا",
    description: "حزمة تجريبية تضم ثلاثية أرض زيكولا كاملة، وتُباع كمنتج واحد.",
    author: "عمرو عبد الحميد",
    price: 12000,
    compareAtPrice: null,
    badge: "حزمة كاملة",
    cover: "cover-night",
    mark: "ثلاثية\nأرض زيكولا",
    coverImage: null,
  },
  {
    id: "khawf",
    slug: "thulathiyat-khawf",
    title: "ثلاثية خوف",
    description: "حزمة تجريبية تضم ثلاثية خوف كاملة، وتُباع كمنتج واحد.",
    author: "أسامة المسلم",
    price: 12000,
    compareAtPrice: null,
    badge: "حزمة كاملة",
    cover: "cover-love",
    mark: "ثلاثية\nخوف",
    coverImage: null,
  },
];
