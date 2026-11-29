"use client";

import { Heart, ShoppingCart } from "lucide-react";
import { useStore } from "@/components/store-provider";

type BookActionProps = {
  bookId: string;
  title: string;
};

export function BookActions({ bookId, title }: BookActionProps) {
  const { favorites, addToCart, toggleFavorite } = useStore();
  const isFavorite = favorites.includes(bookId);

  return (
    <div className="book-actions book-actions-favorite">
      <button
        className={`favorite-book${isFavorite ? " is-favorite" : ""}`}
        type="button"
        onClick={() => toggleFavorite(bookId)}
        aria-label={isFavorite ? `إزالة ${title} من الرغبات` : `إضافة ${title} إلى الرغبات`}
        title={isFavorite ? `إزالة ${title} من الرغبات` : `إضافة ${title} إلى الرغبات`}
        aria-pressed={isFavorite}
      >
        <Heart size={19} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
      </button>
      <button
        className="desktop-book-add"
        type="button"
        onClick={() => addToCart(bookId)}
        aria-label={`إضافة ${title} إلى السلة`}
        title={`إضافة ${title} إلى السلة`}
      >
        <ShoppingCart size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export function BookCartButton({ bookId, title }: BookActionProps) {
  const { addToCart } = useStore();

  return (
    <button
      className="book-add-to-cart"
      type="button"
      onClick={() => addToCart(bookId)}
      aria-label={`إضافة ${title} إلى السلة`}
    >
      <ShoppingCart size={18} aria-hidden="true" />
      <span>أضف إلى السلة</span>
    </button>
  );
}
