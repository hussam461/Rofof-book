const priceFormatter = new Intl.NumberFormat("ar-YE");

export function formatPrice(amount: number): string {
  return `${priceFormatter.format(amount)} ر.ي`;
}
