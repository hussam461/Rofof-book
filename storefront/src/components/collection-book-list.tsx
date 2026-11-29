"use client";

import { useState, type CSSProperties } from "react";
import { BookOpenText } from "lucide-react";
import { BookCard, type BookCardBook } from "@/components/book-card";

type SortOrder = "recommended" | "price-ascending" | "price-descending" | "title";

const columnOptions = [6, 5, 4, 3, 2] as const;

export function CollectionBookList({ books }: { books: readonly BookCardBook[] }) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("recommended");
  const [columns, setColumns] = useState<number>(6);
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
          <div className="collection-column-controls" role="group" aria-label="عدد الأعمدة في عرض الكتب">
            {columnOptions.map((count) => (
              <button
                key={count}
                type="button"
                className={columns === count ? "is-selected" : undefined}
                onClick={() => setColumns(count)}
                aria-label={`عرض ${count} أعمدة`}
                aria-pressed={columns === count}
              >
                <span aria-hidden="true">{count}</span>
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

      <div className="books-grid collection-books-grid" style={gridStyle}>
        {sortedBooks.map((book) => <BookCard key={book.id} book={book} />)}
      </div>
    </>
  );
}
