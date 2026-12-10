"use client";

import { useState } from "react";
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useStore } from "@/components/store-provider";

type ProductDetailActionsProps = {
  productId: string;
  title: string;
  isAvailable?: boolean;
};

export function ProductDetailActions({ productId, title, isAvailable = true }: ProductDetailActionsProps) {
  const { favorites, addQuantityToCart, toggleFavorite } = useStore();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const isFavorite = favorites.includes(productId);

  function handleAddToCart() {
    if (!isAvailable) return;
    addQuantityToCart(productId, quantity);
  }

  function handleBuyNow() {
    if (!isAvailable) return;
    const search = new URLSearchParams({ buyNow: productId, quantity: String(quantity) });
    router.push(`/checkout?${search.toString()}`);
  }

  return (
    <div className="book-detail-purchase">
      <div className="book-detail-actions">
        <div className="book-detail-qty" role="group" aria-label={`الكمية المطلوبة من ${title}`}>
          <button
            type="button"
            onClick={() => setQuantity((current) => Math.max(1, current - 1))}
            disabled={!isAvailable || quantity <= 1}
            aria-label="تقليل الكمية"
          >
            <Minus size={15} aria-hidden="true" />
          </button>
          <span aria-live="polite">{quantity}</span>
          <button
            type="button"
            onClick={() => setQuantity((current) => current + 1)}
            disabled={!isAvailable}
            aria-label="زيادة الكمية"
          >
            <Plus size={15} aria-hidden="true" />
          </button>
        </div>

        <button className="book-detail-add" type="button" onClick={handleAddToCart} disabled={!isAvailable} aria-label={isAvailable ? `إضافة ${title} إلى السلة` : `${title} غير متوفر حاليًا`}>
          <ShoppingCart size={19} aria-hidden="true" />
          <span>{isAvailable ? "أضف إلى السلة" : "غير متوفر حاليًا"}</span>
        </button>

        <button
          className={`book-detail-favorite has-action-tooltip${isFavorite ? " is-favorite" : ""}`}
          type="button"
          onClick={() => toggleFavorite(productId)}
          aria-label={isFavorite ? `إزالة ${title} من المفضلة` : `إضافة ${title} إلى المفضلة`}
          aria-pressed={isFavorite}
        >
          <Heart size={19} fill={isFavorite ? "currentColor" : "none"} aria-hidden="true" />
          <span className="store-action-tooltip" aria-hidden="true">{isFavorite ? "إزالة من الرغبات" : "أضف إلى قائمة الرغبات"}</span>
        </button>
      </div>

      <button className="book-detail-buy-now" type="button" onClick={handleBuyNow} disabled={!isAvailable}>
        {isAvailable ? "شراء الآن" : "غير متوفر حاليًا"}
      </button>
    </div>
  );
}
