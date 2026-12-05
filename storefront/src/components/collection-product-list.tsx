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
      <div className="collection-toolbar">
        <p className="collection-result-count" aria-live="polite">
          {products.length} {products.length === 1 ? itemLabel.singular : itemLabel.plural}
        </p>
        <div className="collection-toolbar-actions">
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
