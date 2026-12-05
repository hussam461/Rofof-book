"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, BookOpen, Minus, Plus, ShoppingCart, Trash2, X } from "lucide-react";
import type { RefObject } from "react";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/lib/storefront/format-price";
import type { StoreProduct } from "@/lib/storefront/types";

type CartDrawerProps = {
  open: boolean;
  products: readonly StoreProduct[];
  dialogRef: RefObject<HTMLElement | null>;
  onClose: () => void;
};

const cartDrawerOverlayClasses = (open: boolean) => [
  "fixed inset-0 z-[210]",
  open
    ? "visible pointer-events-auto opacity-100 [transition:opacity_.55s_ease,visibility_0s]"
    : "invisible pointer-events-none opacity-0 [transition:opacity_.55s_ease,visibility_0s_linear_.55s]",
  "[@media(prefers-reduced-motion:reduce)]:transition-none",
].join(" ");

const cartDrawerClasses = (open: boolean) => [
  "absolute [inset-block:0] left-0 right-auto flex w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden bg-[#fffdf8] shadow-[18px_0_50px_#101a1430]",
  open ? "[transform:translateX(0)]" : "[transform:translateX(-105%)]",
  "[transition:transform_.55s_cubic-bezier(.22,1,.36,1)] [@media(prefers-reduced-motion:reduce)]:transition-none",
].join(" ");

const cartDrawerHeadingClasses = [
  "grid min-h-[88px] grid-cols-[42px_1fr_42px] items-center gap-3 border-b border-[#e9e5dd] px-[22px]",
  "[@media(max-width:600px)]:min-h-[74px] [@media(max-width:600px)]:px-[14px]",
].join(" ");
const cartDrawerHeaderActionClasses = "grid size-10 place-items-center rounded-full border-0 bg-[#f2f4ef]";

export function CartDrawer({ open, products, dialogRef, onClose }: CartDrawerProps) {
  const { cart, addToCart, updateQuantity } = useStore();
  const productsById = new Map(products.map((product) => [product.id, product] as const));
  const items = [...cart].reverse().flatMap((line) => {
    const product = productsById.get(line.productId);
    return product ? [{ product, quantity: line.quantity }] : [];
  });
  const count = cart.reduce((total, line) => total + line.quantity, 0);
  const total = cart.reduce((sum, line) => sum + (productsById.get(line.productId)?.price ?? 0) * line.quantity, 0);
  return (
    <div className={cartDrawerOverlayClasses(open)} aria-hidden={!open} inert={!open}>
      <button className="absolute inset-0 h-full w-full cursor-default border-0 bg-[#111712b8]" type="button" onClick={onClose} aria-label="إغلاق سلة التسوق" />
      <aside id="cart-drawer" ref={dialogRef} className={cartDrawerClasses(open)} role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title" aria-describedby="cart-drawer-summary">
        <header className={cartDrawerHeadingClasses}>
          <button className={`${cartDrawerHeaderActionClasses} cursor-pointer text-[#365340] hover:bg-[#e7eee8]`} type="button" onClick={onClose} aria-label="إغلاق السلة"><X size={22} /></button>
          <div className="text-center">
            <h2 id="cart-drawer-title" className="m-0 text-[18px] font-[800] text-[#263d30]">سلة التسوق</h2>
            <p id="cart-drawer-summary" className="mb-0 mt-[5px] text-[11px] text-[#78837a]">{count ? `${count} منتج في سلتك` : "سلتك بانتظار منتج جديد"}</p>
          </div>
          <span className={`${cartDrawerHeaderActionClasses} justify-self-end text-[var(--store-brand)]`}><ShoppingCart size={20} /></span>
        </header>
        {cart.length === 0 ? (
          <div className="cart-drawer-empty">
            <span><BookOpen size={29} /></span>
            <strong>سلتك فارغة حالياً</strong>
            <p>أضف كتاباً أو حزمة تعجبك، وستجدها هنا جاهزة للطلب.</p>
            <button type="button" onClick={onClose}>متابعة تصفح الكتب</button>
          </div>
        ) : (
          <>
            <ul className="cart-drawer-items">
              {items.map(({ product, quantity }) => (
                <li className="cart-drawer-item" key={product.id}>
                  <div className={`cart-drawer-cover ${product.cover}`}>
                    {product.coverImage ? <Image src={product.coverImage} alt={`غلاف ${product.title}`} fill sizes="84px" /> : <strong>{product.mark ?? product.title}</strong>}
                  </div>
                  <div className="cart-drawer-item-info">
                    <strong>{product.title}</strong>
                    {product.author && <span>{product.author}</span>}
                    <b>{formatPrice(product.price)}</b>
                    <div className="cart-drawer-quantity" aria-label={`الكمية ${quantity}`}>
                      <button type="button" onClick={() => updateQuantity(product.id, quantity - 1)} aria-label={`تقليل كمية ${product.title}`}><Minus size={14} /></button>
                      <span>{quantity}</span>
                      <button type="button" onClick={() => addToCart(product.id)} aria-label={`زيادة كمية ${product.title}`}><Plus size={14} /></button>
                    </div>
                  </div>
                  <button className="cart-drawer-remove" type="button" onClick={() => updateQuantity(product.id, 0)} aria-label={`حذف ${product.title} من السلة`}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
            <footer className="cart-drawer-footer">
              <div className="cart-drawer-total"><span>الإجمالي</span><strong>{formatPrice(total)}</strong></div>
              <p>رسوم التوصيل تُحسب عند إتمام الطلب.</p>
              <Link className="cart-drawer-checkout" href="/checkout" onClick={onClose}>إتمام الطلب <ArrowLeft size={17} /></Link>
              <button type="button" className="cart-drawer-continue" onClick={onClose}>متابعة التسوق</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
