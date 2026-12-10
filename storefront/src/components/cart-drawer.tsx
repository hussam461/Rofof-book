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

const cartDrawerStyles = {
  itemList: "m-0 flex-1 list-none overflow-y-auto overscroll-contain px-[22px] py-[10px] max-[600px]:px-4",
  item: "grid grid-cols-[72px_minmax(0,1fr)_34px] items-center gap-[14px] border-b border-[#eee9df] py-[17px] max-[600px]:grid-cols-[64px_minmax(0,1fr)_32px] max-[600px]:gap-[11px]",
  cover: "relative grid h-[100px] w-[72px] place-items-center overflow-hidden rounded-[4px] shadow-[2px_5px_14px_#1e2b211f] max-[600px]:h-[90px] max-[600px]:w-16",
  coverFallback: "p-2 text-center text-[13px] leading-[1.7]",
  itemInfo: "flex min-w-0 flex-col items-start gap-[6px]",
  itemTitle: "text-[13px] leading-[1.6] text-[#263a2e]",
  itemAuthor: "text-[11px] text-[#7c877e]",
  itemPrice: "text-[13px] text-[var(--store-brand)]",
  quantity: "mt-1 inline-flex h-8 items-center gap-[13px] rounded-md border border-[#e5e7df] px-[7px] text-[#334a3a]",
  quantityButton: "grid size-7 cursor-pointer place-items-center rounded border-0 bg-transparent text-inherit hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-40",
  quantityValue: "min-w-3 text-center text-xs font-bold",
  removeButton: "grid size-[34px] cursor-pointer place-items-center rounded-full border-0 bg-transparent text-[#9b7169] hover:bg-[#f8ece8] hover:text-[#a3443d]",
  footer: "border-t border-[#e9e5dd] bg-[#fffdf8] px-6 pt-5 pb-[max(20px,env(safe-area-inset-bottom))] max-[600px]:px-[17px]",
  total: "flex items-center justify-between text-[15px] font-[750] text-[#283e32]",
  totalValue: "text-[17px] text-[var(--store-brand)]",
  footerNote: "mt-2 mb-4 text-[11px] text-[#7c877e]",
  actionButton: "flex min-h-[46px] cursor-pointer items-center justify-center gap-[9px] rounded-md border-0 font-sans text-[13px] font-[750]",
  checkoutButton: "w-full bg-primary text-primary-foreground disabled:cursor-not-allowed disabled:bg-[#aab8ad]",
  continueButton: "mt-[9px] w-full border border-[#e5e7df] bg-transparent text-[#52675a]",
  emptyState: "flex flex-1 flex-col items-center justify-center p-8 text-center",
  emptyIcon: "grid size-[66px] place-items-center rounded-full bg-secondary text-primary",
  emptyTitle: "mt-5 text-[17px] text-[#293d31]",
  emptyDescription: "mt-2 mb-5 max-w-[270px] text-xs leading-[1.8] text-[#78837a]",
  emptyButton: "min-w-[190px] w-auto px-[18px] bg-primary text-primary-foreground",
} as const;

export function CartDrawer({ open, products, dialogRef, onClose }: CartDrawerProps) {
  const { cart, addToCart, updateQuantity } = useStore();
  const productsById = new Map(products.map((product) => [product.id, product] as const));
  const items = [...cart].reverse().flatMap((line) => {
    const product = productsById.get(line.productId);
    return product ? [{ product, quantity: line.quantity }] : [];
  });
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const hasUnavailableItems = items.some(({ product }) => product.isAvailable === false);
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
        {items.length === 0 ? (
          <div className={cartDrawerStyles.emptyState}>
            <span className={cartDrawerStyles.emptyIcon}><BookOpen size={29} /></span>
            <strong className={cartDrawerStyles.emptyTitle}>سلتك فارغة حالياً</strong>
            <p className={cartDrawerStyles.emptyDescription}>أضف كتاباً أو حزمة تعجبك، وستجدها هنا جاهزة للطلب.</p>
            <button className={`${cartDrawerStyles.actionButton} ${cartDrawerStyles.emptyButton}`} type="button" onClick={onClose}>متابعة تصفح الكتب</button>
          </div>
        ) : (
          <>
            <ul className={cartDrawerStyles.itemList}>
              {items.map(({ product, quantity }) => (
                <li className={cartDrawerStyles.item} key={product.id}>
                  <div className={`${cartDrawerStyles.cover} ${product.cover}`}>
                    {product.coverImage ? <Image className="object-cover" src={product.coverImage} alt={`غلاف ${product.title}`} fill sizes="84px" /> : <strong className={cartDrawerStyles.coverFallback}>{product.mark ?? product.title}</strong>}
                  </div>
                  <div className={cartDrawerStyles.itemInfo}>
                    <strong className={cartDrawerStyles.itemTitle}>{product.title}</strong>
                    {product.author && <span className={cartDrawerStyles.itemAuthor}>{product.author}</span>}
                    {product.isAvailable === false && <span className="text-xs font-semibold text-destructive">غير متوفر حاليًا</span>}
                    <b className={cartDrawerStyles.itemPrice}>{formatPrice(product.price)}</b>
                    <div className={cartDrawerStyles.quantity} aria-label={`الكمية ${quantity}`}>
                      <button className={cartDrawerStyles.quantityButton} type="button" onClick={() => updateQuantity(product.id, quantity - 1)} aria-label={`تقليل كمية ${product.title}`}><Minus size={14} /></button>
                      <span className={cartDrawerStyles.quantityValue}>{quantity}</span>
                      <button className={cartDrawerStyles.quantityButton} type="button" onClick={() => addToCart(product.id)} aria-label={`زيادة كمية ${product.title}`} disabled={product.isAvailable === false}><Plus size={14} /></button>
                    </div>
                  </div>
                  <button className={cartDrawerStyles.removeButton} type="button" onClick={() => updateQuantity(product.id, 0)} aria-label={`حذف ${product.title} من السلة`}><Trash2 size={17} /></button>
                </li>
              ))}
            </ul>
            <footer className={cartDrawerStyles.footer}>
              <div className={cartDrawerStyles.total}><span>الإجمالي</span><strong className={cartDrawerStyles.totalValue}>{formatPrice(total)}</strong></div>
              <p className={cartDrawerStyles.footerNote}>رسوم التوصيل تُحسب عند إتمام الطلب.</p>
              {hasUnavailableItems ? (
                <p className="mb-3 rounded-lg bg-destructive/5 px-3 py-2 text-xs leading-5 text-destructive" role="status">
                  احذف المنتجات غير المتوفرة قبل المتابعة إلى إتمام الطلب.
                </p>
              ) : (
                <Link className={`${cartDrawerStyles.actionButton} ${cartDrawerStyles.checkoutButton}`} href="/checkout" onClick={onClose}>إتمام الطلب <ArrowLeft size={17} /></Link>
              )}
              <button type="button" className={`${cartDrawerStyles.actionButton} ${cartDrawerStyles.continueButton}`} onClick={onClose}>متابعة التسوق</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
