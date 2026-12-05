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
    <label className="flex items-center gap-[9px] whitespace-nowrap text-xs text-collection-sort-label max-[600px]:gap-[6px] max-[600px]:text-[11px]">
      <span>الترتيب</span>
      <select
        className="min-h-[42px] min-w-[170px] cursor-pointer rounded-lg border border-collection-sort-border bg-white px-[11px] py-[7px] font-sans text-xs font-normal leading-normal text-collection-sort-foreground max-[600px]:min-h-[40px] max-[600px]:min-w-[150px] max-[600px]:text-[11px]"
        value={value}
        onChange={(event) => onValueChange(event.currentTarget.value as ProductSortOrder)}
      >
        {productSortOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
