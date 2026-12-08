import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpen, Trash2, X } from "lucide-react";
import type { RefObject } from "react";
import { formatPrice } from "@/lib/storefront/format-price";
import type { StoreProduct } from "@/lib/storefront/types";

export type FavoritesPopoverPosition = Readonly<{
  top: number;
  right: number;
  maxHeight: number;
}>;

type FavoritesPopoverProps = {
  products: readonly StoreProduct[];
  position: FavoritesPopoverPosition;
  popoverRef: RefObject<HTMLElement | null>;
  onClose: () => void;
  onNavigate: () => void;
  onRemoveFavorite: (productId: string) => void;
  onAddToCart: () => void;
};

export function FavoritesPopover({
  products,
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
          <small>{products.length ? `${products.length} منتجات` : "رفوفك تنتظر منتجاً"}</small>
        </div>
        <button className="popover-close" type="button" onClick={onClose} aria-label="إغلاق">
          <X size={19} />
        </button>
      </div>

      {products.length === 0 ? (
        <p className="store-empty">احفظ المنتجات التي أعجبتك لتجدها هنا.</p>
      ) : (
        <ul className="store-lines">
          {products.map((product) => (
            <li key={product.id}>
              <Link
                className={`mini-cover ${product.cover}`}
                href={`/books/${product.slug}`}
                aria-label={`عرض ${product.title}`}
                onClick={onNavigate}
              >
                {product.coverImage ? <Image src={product.coverImage} alt="" fill sizes="40px" /> : <BookOpen size={19} />}
              </Link>
              <div className="store-line-info">
                <Link className="store-line-link" href={`/books/${product.slug}`} onClick={onNavigate}>
                  <strong>{product.title}</strong>
                </Link>
                <small>{formatPrice(product.price)}</small>
              </div>
              <button
                className="remove-favorite"
                type="button"
                onClick={() => onRemoveFavorite(product.id)}
                aria-label={`إزالة ${product.title} من الرغبات`}
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {products.length > 0 && (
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
