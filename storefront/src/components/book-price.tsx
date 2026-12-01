import { formatPrice } from "@/lib/storefront/format-price";

type BookPriceProps = {
  price: number;
  compareAtPrice: number | null;
  className: string;
};

export function BookPrice({ price, compareAtPrice, className }: BookPriceProps) {
  const hasValidComparePrice =
    compareAtPrice !== null && Number.isFinite(compareAtPrice) && compareAtPrice > price;

  return (
    <div className={className}>
      {hasValidComparePrice ? (
        <del className="book-price-previous">{formatPrice(compareAtPrice)}</del>
      ) : null}
      <strong className="book-price-current">{formatPrice(price)}</strong>
    </div>
  );
}
