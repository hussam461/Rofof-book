"use client";

import { useEffect, useState, type CSSProperties, type RefObject } from "react";

export function useCollectionGridColumns(gridRef: RefObject<HTMLDivElement | null>, itemCount: number) {
  const [columns, setColumns] = useState<number | null>(null);
  const [minColumns, setMinColumns] = useState(2);
  const [maxColumns, setMaxColumns] = useState(6);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const updateColumnLimit = () => {
      const styles = window.getComputedStyle(grid);
      const minimum = Number.parseInt(styles.getPropertyValue("--collection-min-columns"), 10);
      const maximum = Number.parseInt(styles.getPropertyValue("--collection-max-columns"), 10);
      if (!Number.isFinite(minimum) || !Number.isFinite(maximum)) return;

      setMinColumns(minimum);
      setMaxColumns(maximum);
      setColumns((current) =>
        current === null ? maximum : Math.min(maximum, Math.max(minimum, current)),
      );
    };

    updateColumnLimit();
    window.addEventListener("resize", updateColumnLimit);
    return () => window.removeEventListener("resize", updateColumnLimit);
  }, [gridRef, itemCount]);

  const gridStyle = columns === null
    ? undefined
    : ({ "--collection-columns": columns } as CSSProperties);

  return { columns, minColumns, maxColumns, setColumns, gridStyle };
}

function getColumnLabel(count: number) {
  if (count === 1) return "عمود واحد";
  if (count === 2) return "عمودين";
  return `${count} أعمدة`;
}

function ColumnLayoutIcon({ columns }: { columns: number }) {
  const gap = 1;
  const cellWidth = (20 - gap * (columns - 1)) / columns;

  return (
    <svg width="24" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true">
      <rect x="0.5" y="1.5" width="23" height="15" rx="0.6" stroke="currentColor" />
      {Array.from({ length: columns }, (_, column) => (
        <rect
          key={column}
          x={2 + column * (cellWidth + gap)}
          y="4"
          width={cellWidth}
          height="10"
          rx="0.5"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

export function CollectionColumnControls({
  columns,
  minColumns,
  maxColumns,
  itemLabel,
  onColumnsChange,
}: {
  columns: number;
  minColumns: number;
  maxColumns: number;
  itemLabel: string;
  onColumnsChange: (columns: number) => void;
}) {
  return (
    <div className="collection-column-controls flex items-center gap-1 [direction:ltr]" role="group" aria-label={`تخطيط شبكة ${itemLabel}`}>
      {Array.from({ length: maxColumns - minColumns + 1 }, (_, index) => maxColumns - index).map((count) => (
        <button
          key={count}
          type="button"
          data-columns={count}
          className="grid size-11 cursor-pointer place-items-center rounded-lg border border-transparent bg-transparent font-sans text-base font-normal text-collection-control transition-colors duration-[160ms] hover:border-collection-control-active-border hover:bg-secondary hover:text-collection-control-active aria-pressed:border-collection-control-active-border aria-pressed:bg-secondary aria-pressed:text-collection-control-active focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-collection-control-focus motion-reduce:transition-none"
          onClick={() => onColumnsChange(count)}
          aria-label={`عرض ${itemLabel} في ${getColumnLabel(count)}`}
          aria-pressed={columns === count}
          title={`عرض ${itemLabel} في ${getColumnLabel(count)}`}
        >
          <ColumnLayoutIcon columns={count} />
        </button>
      ))}
    </div>
  );
}
