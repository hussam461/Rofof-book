import type { StoreBook } from "@/lib/storefront/types";

export const literaryBooks = [
  { id: "morisaki-bookshop", title: "أيام في مكتبة موريساكي", author: null, price: 1300, compareAtPrice: null, badge: null, collectionIds: ["novels", "variety"], cover: "cover-night", mark: null, coverImage: "/images/books/morisaki.webp" },
  { id: "rebel-spirits", title: "الأرواح المتمردة", author: null, price: 1000, compareAtPrice: null, badge: null, collectionIds: ["novels", "variety"], cover: "cover-love", mark: null, coverImage: "/images/books/rebel-spirits.webp" },
  { id: "deep-book", title: "أعمق", author: null, price: 1400, compareAtPrice: null, badge: null, collectionIds: ["variety"], cover: "cover-habits", mark: null, coverImage: "/images/books/deep.webp" },
  { id: "east-of-eden", title: "شرق عدن", author: null, price: 1900, compareAtPrice: null, badge: null, collectionIds: ["novels", "variety", "american"], cover: "cover-night", mark: null, coverImage: "/images/books/east-of-eden.webp" },
  { id: "gulliver-travels", title: "رحلات غلف", author: null, price: 1900, compareAtPrice: null, badge: null, collectionIds: ["novels", "variety", "british"], cover: "cover-art", mark: null, coverImage: "/images/books/gulliver.webp" },
  { id: "torunka-cafe", title: "أيام في مقهى تورونكا", author: null, price: 1600, compareAtPrice: null, badge: null, collectionIds: ["novels", "variety"], cover: "cover-habits", mark: null, coverImage: "/images/books/torunka-cafe.webp" },
] satisfies readonly StoreBook[];
