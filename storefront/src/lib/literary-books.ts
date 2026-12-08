import type { StoreBook } from "@/lib/storefront/types";

export const literaryBooks = [
  { id: "morisaki-bookshop", slug: "ayam-fi-maktabat-morisaki", title: "أيام في مكتبة موريساكي", author: null, price: 1300, compareAtPrice: null, badge: null, categoryIds: ["category-novels", "category-variety"], cover: "cover-night", mark: null, coverImage: "/images/books/morisaki.webp" },
  { id: "rebel-spirits", slug: "al-arwah-al-mutamarrida", title: "الأرواح المتمردة", author: null, price: 1000, compareAtPrice: null, badge: null, categoryIds: ["category-novels", "category-variety"], cover: "cover-love", mark: null, coverImage: "/images/books/rebel-spirits.webp" },
  { id: "deep-book", slug: "amq", title: "أعمق", author: null, price: 1400, compareAtPrice: null, badge: null, categoryIds: ["category-variety"], cover: "cover-habits", mark: null, coverImage: "/images/books/deep.webp" },
  { id: "east-of-eden", slug: "sharq-adan", title: "شرق عدن", author: null, price: 1900, compareAtPrice: null, badge: null, categoryIds: ["category-novels", "category-variety", "genre-american"], cover: "cover-night", mark: null, coverImage: "/images/books/east-of-eden.webp" },
  { id: "gulliver-travels", slug: "rihlat-ghulifer", title: "رحلات غلف", author: null, price: 1900, compareAtPrice: null, badge: null, categoryIds: ["category-novels", "category-variety", "genre-british"], cover: "cover-art", mark: null, coverImage: "/images/books/gulliver.webp" },
  { id: "torunka-cafe", slug: "ayam-fi-maqha-torunka", title: "أيام في مقهى تورونكا", author: null, price: 1600, compareAtPrice: null, badge: null, categoryIds: ["category-novels", "category-variety"], cover: "cover-habits", mark: null, coverImage: "/images/books/torunka-cafe.webp" },
] satisfies readonly StoreBook[];
