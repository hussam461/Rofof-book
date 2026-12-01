type BookBadgeProps = {
  label: string | null;
  variant: "card" | "details";
};

const variantClasses = {
  card: "book-badge--card",
  details: "book-badge--details",
} as const;

export function BookBadge({ label, variant }: BookBadgeProps) {
  const visibleLabel = label?.trim();

  if (!visibleLabel) return null;

  return (
    <span className={`book-badge ${variantClasses[variant]}`}>
      {visibleLabel}
    </span>
  );
}
