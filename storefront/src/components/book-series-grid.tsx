"use client";

import { CollectionProductList } from "@/components/collection-product-list";
import type { StoreProduct } from "@/lib/storefront/types";

export function BookSeriesGrid({ products }: { products: readonly StoreProduct[] }) {
  return (
    <CollectionProductList
      products={products}
      itemLabel={{ singular: "سلسلة", plural: "سلاسل" }}
      emptyState={{ title: "لا توجد سلاسل حالياً", description: "ستظهر السلاسل هنا عند إضافتها إلى المتجر." }}
    />
  );
}
