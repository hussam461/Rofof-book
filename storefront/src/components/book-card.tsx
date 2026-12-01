import Image from "next/image";
import Link from "next/link";
import { BookActions, BookCartButton } from "@/components/book-actions";
import { BookBadge } from "@/components/book-badge";
import { BookPrice } from "@/components/book-price";
import type { StoreBook } from "@/lib/storefront/types";

export type BookCardBook = Pick<StoreBook, "id" | "title" | "author" | "price" | "compareAtPrice" | "badge" | "cover" | "mark" | "coverImage">;

export function BookCard({ book, layout = "grid", favoriteAction = "favorite" }: { book: BookCardBook; layout?: "grid" | "list"; favoriteAction?: "favorite" | "remove" }) {
  const isListLayout = layout === "list";
  const bookHref = `/books/${book.id}`;

  return (
    <article className={`book-card${isListLayout ? " book-card-list" : ""}`}>
      <div className={`book-cover-wrap${book.coverImage ? " literary-cover" : ""}`}>
        <Link className="book-cover-link" href={bookHref} aria-label={`عرض تفاصيل ${book.title}`}>
          {book.coverImage ? (
            <Image
              className="literary-cover-image"
              src={book.coverImage}
              alt={`غلاف ${book.title}`}
              fill
              sizes={isListLayout ? "(max-width: 600px) 30vw, 180px" : "(max-width: 600px) 45vw, (max-width: 900px) 22vw, 16vw"}
            />
          ) : (
            <div className={`book-cover ${book.cover}`} aria-label={`غلاف كتاب ${book.title}`} role="img">
              <strong>{(book.mark ?? book.title).split("\n").map((line, index) => <span key={`${index}-${line}`}>{line}</span>)}</strong>
            </div>
          )}
        </Link>
        <BookBadge label={book.badge} variant="card" />
        {!isListLayout && <BookActions bookId={book.id} title={book.title} mode={favoriteAction} />}
      </div>
      <div className="book-info">
        <div className="book-title-row">
          <h3><Link className="book-title-link" href={bookHref}>{book.title}</Link></h3>
          {isListLayout && <BookActions bookId={book.id} title={book.title} mode={favoriteAction} />}
        </div>
        {isListLayout && book.author && <p className="book-author">{book.author}</p>}
        <BookPrice className="price-row" price={book.price} compareAtPrice={book.compareAtPrice} />
        <BookCartButton bookId={book.id} title={book.title} />
      </div>
    </article>
  );
}
