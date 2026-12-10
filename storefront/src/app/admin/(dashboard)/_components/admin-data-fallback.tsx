type AdminDataFallbackProps = {
  kind: "form" | "list";
  label: string;
};

export function AdminDataFallback({ kind, label }: AdminDataFallbackProps) {
  return (
    <div className="grid gap-3" role="status" aria-label={label} aria-busy="true">
      <span className="sr-only">{label}</span>
      {kind === "list" ? (
        Array.from({ length: 4 }, (_, index) => (
          <div className="h-24 animate-pulse rounded-2xl border border-border bg-card" key={index} />
        ))
      ) : (
        <>
          <div className="h-56 animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-40 animate-pulse rounded-2xl border border-border bg-card" />
          <div className="h-20 animate-pulse rounded-2xl border border-border bg-card" />
        </>
      )}
    </div>
  );
}
