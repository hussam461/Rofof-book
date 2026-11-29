"use client";

import Image from "next/image";
import { ArrowLeft, BookOpen, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import type { RefObject } from "react";
import { useStore } from "@/components/store-provider";
import type { StoreBook } from "@/lib/storefront/types";

type CartDrawerProps = {
  open: boolean;
  books: readonly StoreBook[];
  dialogRef: RefObject<HTMLElement | null>;
  onClose: () => void;
};

function formatPrice(amount: number) {
  return `${new Intl.NumberFormat("ar-YE").format(amount)} ر.ي`;
}

export function CartDrawer({ open, books, dialogRef, onClose }: CartDrawerProps) {
  const { cart, addToCart, updateQuantity } = useStore();
  const booksById = new Map(books.map((book) => [book.id, book] as const));
  const items = [...cart].reverse().flatMap((line) => {
    const book = booksById.get(line.bookId);
    return book ? [{ book, quantity: line.quantity }] : [];
  });
  const count = cart.reduce((total, line) => total + line.quantity, 0);
  const total = cart.reduce((sum, line) => sum + (booksById.get(line.bookId)?.price ?? 0) * line.quantity, 0);
  return (
    <div className={`cart-drawer-overlay${open ? " is-open" : ""}`} aria-hidden={!open} inert={!open}>
      <button className="cart-drawer-backdrop" type="button" onClick={onClose} aria-label="إغلاق سلة التسوق" />
      <aside id="cart-drawer" ref={dialogRef} className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" aria-describedby="cart-drawer-summary">
        <header className="cart-drawer-heading">
          <button className="cart-drawer-close" type="button" onClick={onClose} aria-label="إغلاق السلة"><X size={22} /></button>
          <div>
            <h2 id="cart-drawer-title">سلة التسوق</h2>
            <p id="cart-drawer-summary">{count ? `${count} كتاب في سلتك` : "رفوفك تنتظر كتاباً جديداً"}</p>
          </div>
          <span className="cart-drawer-heading-icon"><ShoppingCart size={20} /></span>
        </header>
        {cart.length === 0 ? (
          <div className="cart-drawer-empty">
            <span><BookOpen size={29} /></span>
            <strong>سلتك فارغة حالياً</strong>
            <p>أضف كتاباً يعجبك، وستجده هنا جاهزاً للطلب.</p>
            <button type="button" onClick={onClose}>متابعة تصفح الكتب</button>
          </div>
        ) : (
          <>
            <ul className="cart-drawer-items">
              {items.map(({ book, quantity }) => (
                <li className="cart-drawer-item" key={book.id}>
                  <div className={`cart-drawer-cover ${book.cover}`}>
                    {book.coverImage ? <Image src={book.coverImage} alt={`غلاف ${book.title}`} fill sizes="84px" /> : <strong>{book.mark ?? book.title}</strong>}
                  </div>
                  <div className="cart-drawer-item-info">
                    <strong>{book.title}</strong>
                    {book.author && <span>{book.author}</span>}
                    <b>{formatPrice(book.price)}</b>
                    <div className="cart-drawer-quantity" aria-label={`الكمية ${quantity}`}>
                      <button type="button" onClick={() => updateQuantity(book.id, quantity - 1)} aria-label={`تقليل كمية ${book.title}`}><Minus size={14} /></button>
                      <span>{quantity}</span>
                      <button type="button" onClick={() => addToCart(book.id)} aria-label={`زيادة كمية ${book.title}`}><Plus size={14} /></button>
                    </div>
                  </div>
                  <button className="cart-drawer-remove" type="button" onClick={() => updateQuantity(book.id, 0)} aria-label={`حذف ${book.title} من السلة`}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
            <footer className="cart-drawer-footer">
              <div className="cart-drawer-total"><span>الإجمالي</span><strong>{formatPrice(total)}</strong></div>
              <p>رسوم التوصيل تُحسب عند إتمام الطلب.</p>
              <button type="button" className="cart-drawer-checkout" disabled aria-describedby="cart-checkout-unavailable">إتمام الطلب <ArrowLeft size={17} /></button>
              <span id="cart-checkout-unavailable" className="sr-only">إتمام الطلب غير متاح في النسخة التجريبية الحالية.</span>
              <button type="button" className="cart-drawer-continue" onClick={onClose}>متابعة التسوق</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
