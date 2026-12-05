"use client";

import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import { CollectionProductList } from "@/components/collection-product-list";
import { useStore } from "@/components/store-provider";
import type { StoreProduct } from "@/lib/storefront/types";

type WishlistProductListProps = {
  products: readonly StoreProduct[];
};

export function WishlistProductList({ products }: WishlistProductListProps) {
  const { favorites, favoritesReady } = useStore();

  if (!favoritesReady) {
    return (
      <div className="collection-loading wishlist-loading" role="status" aria-busy="true" aria-live="polite">
        <span className="collection-loading-indicator" aria-hidden="true" />
        <p>جارٍ استعادة قائمة رغباتك...</p>
      </div>
    );
  }

  const favoriteIds = new Set(favorites);
  const favoriteProducts = products.filter((product) => favoriteIds.has(product.id));

  if (favoriteProducts.length === 0) {
    return (
      <section className="collection-empty-state wishlist-empty-state" aria-labelledby="wishlist-empty-title">
        <span><Heart size={27} aria-hidden="true" /></span>
        <h2 id="wishlist-empty-title">قائمة رغباتك فارغة حالياً</h2>
        <p>اضغط على أيقونة القلب لأي منتج لتحفظه هنا وتعود إليه لاحقاً.</p>
        <Link className="wishlist-empty-action" href="/#categories">
          تصفّح المتجر <ArrowLeft size={16} aria-hidden="true" />
        </Link>
      </section>
    );
  }

  return (
    <CollectionProductList
      products={favoriteProducts}
      itemLabel={{ singular: "منتج", plural: "منتجات" }}
      favoriteAction="remove"
    />
  );
}
