import type { StoreBook } from "@/lib/storefront/types";

export const demoBooks = [
  { id: "midnight-library", title: "مكتبة منتصف الليل", author: "مات هيغ", price: 4500, compareAtPrice: 5500, badge: "الأكثر طلباً", collectionIds: ["novels", "variety"], cover: "cover-night", mark: "بين حياةٍ\nوحياة", coverImage: null },
  { id: "subtle-art", title: "فن اللامبالاة", author: "مارك مانسون", price: 3500, compareAtPrice: 4000, badge: "خصم مميز", collectionIds: ["philosophy", "development", "learning", "variety"], cover: "cover-art", mark: "فن\nاللامبالاة", coverImage: null },
  { id: "loved-you", title: "أحببتك أكثر مما ينبغي", author: "أثير عبدالله النشمي", price: 4000, compareAtPrice: null, badge: "اختيار القراء", collectionIds: ["novels", "variety"], cover: "cover-love", mark: "أحببتك\nأكثر", coverImage: null },
  { id: "atomic-habits", title: "العادات الذرية", author: "جيمس كلير", price: 5000, compareAtPrice: 6000, badge: "الأكثر مبيعاً", collectionIds: ["development", "learning", "variety"], cover: "cover-habits", mark: "العادات\nالذرية", coverImage: null },
] satisfies readonly StoreBook[];

export type DemoBook = (typeof demoBooks)[number];
