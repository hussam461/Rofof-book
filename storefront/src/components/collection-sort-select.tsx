import { productSortOptions, type ProductSortOrder } from "@/lib/storefront/product-sorting";

type CollectionSortSelectProps = {
  value: ProductSortOrder;
  onValueChange: (value: ProductSortOrder) => void;
};

export function CollectionSortSelect({
  value,
  onValueChange,
}: CollectionSortSelectProps) {
  return (
    <label className="collection-sort">
      <span>الترتيب</span>
      <select value={value} onChange={(event) => onValueChange(event.currentTarget.value as ProductSortOrder)}>
        {productSortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
