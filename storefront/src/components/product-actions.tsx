"use client";

import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useStore } from "@/components/store-provider";

type ProductActionProps = {
  productId: string;
  title: string;
};

type ProductActionsProps = ProductActionProps & {
  mode?: "favorite" | "remove";
};

export function ProductActions({ productId, title, mode = "favorite" }: ProductActionsProps) {
  const { favorites, addToCart, toggleFavorite } = useStore();
  const isFavorite = favorites.includes(productId);

  return (
    <div className={`book-actions book-actions-favorite${mode === "remove" ? " book-actions-remove" : ""}`}>
      {mode === "remove" ? (
        <button
          className="remove-favorite-book has-action-tooltip"
          type="button"
          onClick={() => toggleFavorite(productId)}
          aria-label={`إزالة ${title} من الرغبات`}
        >
          <Trash2 size={18} aria-hidden="true" />
          <span className="store-action-tooltip" aria-hidden="true">إزالة من الرغبات</span>
        </button>
      ) : (
        <button
          className={`favorite-book has-action-tooltip${isFavorite ? " is-favorite" : ""}`}
          type="button"
          onClick={() => toggleFavorite(productId)}
          aria-label={isFavorite ? `إزالة ${title} من الرغبات` : `إضافة ${title} إلى الرغبات`}
          aria-pressed={isFavorite}
        >
          <Heart size={19} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
          <span className="store-action-tooltip" aria-hidden="true">{isFavorite ? "إزالة من الرغبات" : "أضف إلى قائمة الرغبات"}</span>
        </button>
      )}
      <button
        className="desktop-book-add has-action-tooltip"
        type="button"
        onClick={() => addToCart(productId)}
        aria-label={`إضافة ${title} إلى السلة`}
      >
        <ShoppingCart size={18} aria-hidden="true" />
        <span className="store-action-tooltip" aria-hidden="true">أضف إلى السلة</span>
      </button>
    </div>
  );
}

export function ProductCartButton({ productId, title }: ProductActionProps) {
  const { addToCart } = useStore();

  return (
    <button
      className="book-add-to-cart"
      type="button"
      onClick={() => addToCart(productId)}
      aria-label={`إضافة ${title} إلى السلة`}
    >
      <ShoppingCart size={18} aria-hidden="true" />
      <span>أضف إلى السلة</span>
    </button>
  );
}
