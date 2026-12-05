import { formatPrice } from "@/lib/storefront/format-price";

type BookPriceProps = {
  price: number;
  compareAtPrice: number | null;
  className: string;
  variant: "catalog" | "detail";
};

const currentPriceClasses = {
  catalog: "whitespace-nowrap text-product-price-current text-[16px] font-semibold max-[600px]:text-[13px]",
  detail: "m-0 text-inherit text-[length:inherit] font-[750]",
} as const;

const previousPriceClasses = {
  catalog: "text-[10px] text-product-price-previous max-[600px]:text-[9px]",
  detail: "whitespace-nowrap text-[0.62em] font-[450] text-detail-price-previous",
} as const;

export function BookPrice({ price, compareAtPrice, className, variant }: BookPriceProps) {
  const hasValidComparePrice =
    compareAtPrice !== null && Number.isFinite(compareAtPrice) && compareAtPrice > price;

  return (
    <div className={className}>
      {hasValidComparePrice ? (
        <del className={previousPriceClasses[variant]}>{formatPrice(compareAtPrice)}</del>
      ) : null}
      <strong className={currentPriceClasses[variant]}>{formatPrice(price)}</strong>
    </div>
  );
}
