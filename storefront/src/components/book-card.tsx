import Image from "next/image";
import { BookActions, BookCartButton } from "@/components/book-actions";
import type { StoreBook } from "@/lib/storefront/types";

export type BookCardBook = Pick<StoreBook, "id" | "title" | "price" | "cover" | "mark" | "coverImage">;

const priceFormatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function BookCard({ book }: { book: BookCardBook }) {
  return (
    <article className="book-card">
      <div className={`book-cover-wrap${book.coverImage ? " literary-cover" : ""}`}>
        {book.coverImage ? (
          <Image
            className="literary-cover-image"
            src={book.coverImage}
            alt={`غلاف ${book.title}`}
            fill
            sizes="(max-width: 600px) 45vw, (max-width: 900px) 22vw, 16vw"
          />
        ) : (
          <div className={`book-cover ${book.cover}`} aria-label={`غلاف كتاب ${book.title}`} role="img">
            <strong>{(book.mark ?? book.title).split("\n").map((line) => <span key={line}>{line}</span>)}</strong>
          </div>
        )}
        <BookActions bookId={book.id} title={book.title} />
      </div>
      <div className="book-info">
        <div className="book-title-row"><h3>{book.title}</h3></div>
        <div className="price-row">
          <strong><small>YER</small> {priceFormatter.format(book.price)}</strong>
        </div>
        <BookCartButton bookId={book.id} title={book.title} />
      </div>
    </article>
  );
}
