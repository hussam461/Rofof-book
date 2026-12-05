"use client";

import { useRef, useState } from "react";
import { BookOpenText } from "lucide-react";
import { CollectionColumnControls, useCollectionGridColumns } from "@/components/collection-grid-layout";
import { CollectionSortSelect } from "@/components/collection-sort-select";
import { ProductCard, type ProductCardItem } from "@/components/product-card";
import { sortStoreProducts, type ProductSortOrder } from "@/lib/storefront/product-sorting";

type CollectionProductListProps = {
  products: readonly ProductCardItem[];
  itemLabel?: { singular: string; plural: string };
  emptyState?: { title: string; description: string };
  favoriteAction?: "favorite" | "remove";
};

const defaultItemLabel = { singular: "منتج", plural: "منتجات" };
const defaultEmptyState = {
  title: "لا توجد منتجات حالياً",
  description: "ستظهر المنتجات هنا عند إضافتها إلى المتجر.",
};

export function CollectionProductList({
  products,
  itemLabel = defaultItemLabel,
  emptyState = defaultEmptyState,
  favoriteAction = "favorite",
}: CollectionProductListProps) {
  const [sortOrder, setSortOrder] = useState<ProductSortOrder>("recommended");
  const gridRef = useRef<HTMLDivElement>(null);
  const { columns, minColumns, maxColumns, setColumns, gridStyle } = useCollectionGridColumns(gridRef, products.length);
  const sortedProducts = sortStoreProducts(products, sortOrder);

  if (products.length === 0) {
    return (
      <div className="collection-empty-state">
        <span><BookOpenText size={27} aria-hidden="true" /></span>
        <h2>{emptyState.title}</h2>
        <p>{emptyState.description}</p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-5 flex min-h-[62px] items-center justify-between gap-5 border-y border-collection-toolbar-border py-[10px] max-[600px]:mb-4 max-[600px]:min-h-0 max-[600px]:flex-col-reverse max-[600px]:items-start max-[600px]:gap-[9px] max-[600px]:py-[11px]">
        <p className="m-0 whitespace-nowrap text-xs font-bold text-collection-result max-[600px]:text-[11px]" aria-live="polite">
          {products.length} {products.length === 1 ? itemLabel.singular : itemLabel.plural}
        </p>
        <div className="flex items-center gap-[22px] max-[900px]:gap-3 max-[600px]:w-full max-[600px]:justify-between">
          <CollectionColumnControls
            columns={columns ?? maxColumns}
            minColumns={minColumns}
            maxColumns={maxColumns}
            itemLabel={itemLabel.plural}
            onColumnsChange={setColumns}
          />
          <CollectionSortSelect value={sortOrder} onValueChange={setSortOrder} />
        </div>
      </div>

      <div ref={gridRef} className="books-grid collection-books-grid" style={gridStyle}>
        {sortedProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            layout={columns === 1 ? "list" : "grid"}
            favoriteAction={favoriteAction}
          />
        ))}
      </div>
    </>
  );
}
