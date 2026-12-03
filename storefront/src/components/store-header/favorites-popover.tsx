import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpen, Trash2, X } from "lucide-react";
import type { RefObject } from "react";
import { formatPrice } from "@/lib/storefront/format-price";
import type { StoreBook } from "@/lib/storefront/types";

export type FavoritesPopoverPosition = Readonly<{
  top: number;
  right: number;
  maxHeight: number;
}>;

type FavoritesPopoverProps = {
  books: readonly StoreBook[];
  position: FavoritesPopoverPosition;
  popoverRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  onNavigate: () => void;
  onRemoveFavorite: (bookId: string) => void;
  onAddToCart: () => void;
};

export function FavoritesPopover({
  books,
  position,
  popoverRef,
  onClose,
  onNavigate,
  onRemoveFavorite,
  onAddToCart,
}: FavoritesPopoverProps) {
  return (
    <aside
      className="store-popover"
      id="store-popover"
      ref={popoverRef}
      style={{ top: position.top, right: position.right, maxHeight: position.maxHeight }}
      role="dialog"
      aria-modal="false"
      aria-labelledby="store-popover-title"
    >
      <div className="store-popover-heading">
        <div>
          <span id="store-popover-title">قائمة الرغبات</span>
          <small>{books.length ? `${books.length} كتب` : "رفوفك تنتظر كتاباً"}</small>
        </div>
        <button className="popover-close" type="button" onClick={onClose} aria-label="إغلاق">
          <X size={19} />
        </button>
      </div>

      {books.length === 0 ? (
        <p className="store-empty">احفظ الكتب التي أعجبتك لتجدها هنا.</p>
      ) : (
        <ul className="store-lines">
          {books.map((book) => (
            <li key={book.id}>
              <Link
                className={`mini-cover ${book.cover}`}
                href={`/books/${book.id}`}
                aria-label={`عرض ${book.title}`}
                onClick={onNavigate}
              >
                {book.coverImage ? <Image src={book.coverImage} alt="" fill sizes="40px" /> : <BookOpen size={19} />}
              </Link>
              <div className="store-line-info">
                <Link className="store-line-link" href={`/books/${book.id}`} onClick={onNavigate}>
                  <strong>{book.title}</strong>
                </Link>
                <small>{formatPrice(book.price)}</small>
              </div>
              <button
                className="remove-favorite"
                type="button"
                onClick={() => onRemoveFavorite(book.id)}
                aria-label={`إزالة ${book.title} من الرغبات`}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {books.length > 0 && (
        <button className="move-favorites" type="button" onClick={onAddToCart}>
          أضف المفضلة إلى السلة <ArrowLeft size={15} />
        </button>
      )}
      <Link className="wishlist-page-link" href="/wishlist" onClick={onNavigate}>
        عرض قائمة الرغبات كاملة <ArrowLeft size={15} aria-hidden="true" />
      </Link>
    </aside>
  );
}
