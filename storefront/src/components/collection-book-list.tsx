"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { BookOpenText } from "lucide-react";
import { BookCard, type BookCardBook } from "@/components/book-card";

type SortOrder = "recommended" | "price-ascending" | "price-descending" | "title";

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

export function CollectionBookList({ books, favoriteAction = "favorite" }: { books: readonly BookCardBook[]; favoriteAction?: "favorite" | "remove" }) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("recommended");
  const [columns, setColumns] = useState<number>(6);
  const [minColumns, setMinColumns] = useState(2);
  const [maxColumns, setMaxColumns] = useState(6);
  const gridRef = useRef<HTMLDivElement>(null);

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
      setColumns((current) => Math.min(maximum, Math.max(minimum, current)));
    };

    updateColumnLimit();
    window.addEventListener("resize", updateColumnLimit);
    return () => window.removeEventListener("resize", updateColumnLimit);
  }, [books.length]);

  const sortedBooks = [...books];

  if (sortOrder === "price-ascending") sortedBooks.sort((a, b) => a.price - b.price);
  if (sortOrder === "price-descending") sortedBooks.sort((a, b) => b.price - a.price);
  if (sortOrder === "title") sortedBooks.sort((a, b) => a.title.localeCompare(b.title, "ar"));

  const gridStyle = { "--collection-columns": columns } as CSSProperties;

  if (books.length === 0) {
    return (
      <div className="collection-empty-state">
        <span><BookOpenText size={27} aria-hidden="true" /></span>
        <h2>لا توجد كتب في هذا القسم حالياً</h2>
        <p>ستظهر الكتب هنا عند إضافتها إلى هذا القسم أو التصنيف.</p>
      </div>
    );
  }

  return (
    <>
      <div className="collection-toolbar">
        <p className="collection-result-count" aria-live="polite">{books.length} {books.length === 1 ? "كتاب" : "كتب"}</p>
        <div className="collection-toolbar-actions">
          <div className="collection-column-controls" role="group" aria-label="تخطيط شبكة الكتب">
            {Array.from({ length: maxColumns - minColumns + 1 }, (_, index) => maxColumns - index).map((count) => (
              <button
                key={count}
                type="button"
                className={columns === count ? "is-selected" : undefined}
                onClick={() => setColumns(count)}
                aria-label={`عرض الكتب في ${getColumnLabel(count)}`}
                aria-pressed={columns === count}
                title={`عرض الكتب في ${getColumnLabel(count)}`}
              >
                <ColumnLayoutIcon columns={count} />
              </button>
            ))}
          </div>
          <label className="collection-sort">
            <span>الترتيب</span>
            <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value as SortOrder)}>
              <option value="recommended">المقترح</option>
              <option value="price-ascending">السعر: الأقل أولاً</option>
              <option value="price-descending">السعر: الأعلى أولاً</option>
              <option value="title">الاسم: أبجدياً</option>
            </select>
          </label>
        </div>
      </div>

      <div ref={gridRef} className="books-grid collection-books-grid" style={gridStyle}>
        {sortedBooks.map((book) => (
          <BookCard key={book.id} book={book} layout={columns === 1 ? "list" : "grid"} favoriteAction={favoriteAction} />
        ))}
      </div>
    </>
  );
}
