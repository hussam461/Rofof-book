"use client";

import { useState } from "react";
import { Check, Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/store-provider";

type BookDetailActionsProps = {
  bookId: string;
  title: string;
};

export function BookDetailActions({ bookId, title }: BookDetailActionsProps) {
  const { cart, favorites, addToCart, toggleFavorite, updateQuantity } = useStore();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const isFavorite = favorites.includes(bookId);

  function addSelectedQuantity() {
    const existingQuantity = cart.find((line) => line.bookId === bookId)?.quantity ?? 0;
    addToCart(bookId);
    if (quantity > 1) updateQuantity(bookId, existingQuantity + quantity);
  }

  function handleAddToCart() {
    addSelectedQuantity();
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1800);
  }

  function handleBuyNow() {
    const search = new URLSearchParams({ buyNow: bookId, quantity: String(quantity) });
    router.push(`/checkout?${search.toString()}`);
  }

  return (
    <div className="book-detail-purchase">
      <div className="book-detail-actions">
        <div className="book-detail-qty" role="group" aria-label={`الكمية المطلوبة من ${title}`}>
          <button
            type="button"
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={quantity <= 1}
            aria-label="تقليل الكمية"
          >
            <Minus size={15} aria-hidden="true" />
          </button>
          <span aria-live="polite">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((current) => Math.min(20, current + 1))}
            disabled={quantity >= 20}
            aria-label="زيادة الكمية"
          >
            <Plus size={15} aria-hidden="true" />
          </button>
        </div>

        <button
          className={`book-detail-add${justAdded ? " is-added" : ""}`}
          type="button"
          onClick={handleAddToCart}
        >
          {justAdded ? <Check size={19} aria-hidden="true" /> : <ShoppingCart size={19} aria-hidden="true" />}
          <span>{justAdded ? "تمت الإضافة للسلة" : "أضف إلى السلة"}</span>
        </button>

        <button
          className={`book-detail-favorite has-action-tooltip${isFavorite ? " is-favorite" : ""}`}
          type="button"
          onClick={() => toggleFavorite(bookId)}
          aria-label={isFavorite ? `إزالة ${title} من المفضلة` : `إضافة ${title} إلى المفضلة`}
          aria-pressed={isFavorite}
        >
          <Heart size={19} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
          <span className="store-action-tooltip" aria-hidden="true">{isFavorite ? "إزالة من الرغبات" : "أضف إلى قائمة الرغبات"}</span>
        </button>
      </div>

      <button className="book-detail-buy-now" type="button" onClick={handleBuyNow}>
        شراء الآن
      </button>
    </div>
  );
}
