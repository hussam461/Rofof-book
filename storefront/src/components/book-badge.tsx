type BookBadgeProps = {
  label: string | null;
  variant: "card" | "details";
};

const baseBadgeClasses = [
  "inline-flex min-h-[25px] max-w-[calc(100%-16px)] items-center justify-center overflow-hidden whitespace-nowrap",
  "rounded-full border border-product-badge-border bg-product-badge-background px-[9px] py-1",
  "text-[10px] font-[750] leading-[1.3] text-ellipsis text-product-badge-foreground",
].join(" ");

const variantClasses = {
  card: "absolute z-[3] top-2.5 right-2.5",
  details: "mb-[7px] text-xs",
} as const;

export function BookBadge({ label, variant }: BookBadgeProps) {
  const visibleLabel = label?.trim();

  if (!visibleLabel) return null;

  return (
    <span className={`${baseBadgeClasses} ${variantClasses[variant]}`}>
      {visibleLabel}
    </span>
  );
}
