import type { StoreBook } from "@/lib/storefront/types";

export const demoBooks = [
  { id: "midnight-library", slug: "maktabat-muntasaf-al-layl", title: "مكتبة منتصف الليل", author: "مات هيغ", price: 4500, compareAtPrice: 5500, badge: "الأكثر طلباً", categoryIds: ["category-novels", "category-variety"], cover: "cover-night", mark: "بين حياةٍ\nوحياة", coverImage: null },
  { id: "subtle-art", slug: "fan-al-lamubalah", title: "فن اللامبالاة", author: "مارك مانسون", price: 3500, compareAtPrice: 4000, badge: "خصم مميز", categoryIds: ["category-philosophy", "category-development", "category-learning", "category-variety"], cover: "cover-art", mark: "فن\nاللامبالاة", coverImage: null },
  { id: "loved-you", slug: "ahbabtuk-akthar-mimma-yanbaghi", title: "أحببتك أكثر مما ينبغي", author: "أثير عبدالله النشمي", price: 4000, compareAtPrice: null, badge: "اختيار القراء", categoryIds: ["category-novels", "category-variety"], cover: "cover-love", mark: "أحببتك\nأكثر", coverImage: null },
  { id: "atomic-habits", slug: "al-adat-al-dhariya", title: "العادات الذرية", author: "جيمس كلير", price: 5000, compareAtPrice: 6000, badge: "الأكثر مبيعاً", categoryIds: ["category-development", "category-learning", "category-variety"], cover: "cover-habits", mark: "العادات\nالذرية", coverImage: null },
] satisfies readonly StoreBook[];

export type DemoBook = (typeof demoBooks)[number];
