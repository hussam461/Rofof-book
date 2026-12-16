"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, MapPin, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useActionState, useCallback, useEffect, useRef } from "react";
import { useStore } from "@/components/store-provider";
import { formatPrice } from "@/lib/storefront/format-price";
import type { StoreProduct } from "@/lib/storefront/types";
import { placeStorefrontOrder, type CheckoutActionState } from "@/app/checkout/actions";

type CheckoutFormProps = {
  products: readonly StoreProduct[];
  directItem?: { productId: string; quantity: number } | null;
};

const governorates = [
  "أمانة العاصمة",
  "عدن",
  "تعز",
  "حضرموت",
  "إب",
  "الحديدة",
  "ذمار",
  "عمران",
  "صعدة",
  "مأرب",
  "الجوف",
  "شبوة",
  "لحج",
  "أبين",
  "البيضاء",
  "الضالع",
  "حجة",
  "المحويت",
  "ريمة",
  "المهرة",
  "أرخبيل سقطرى",
];

const initialActionState: CheckoutActionState = { message: null, orderId: null };

export function CheckoutForm({ products, directItem = null }: CheckoutFormProps) {
  const { cart, cartReady, clearCart } = useStore();
  const idempotencyKeyRef = useRef<string | null>(null);
  const submitOrder = useCallback((previousState: CheckoutActionState, formData: FormData) => {
    idempotencyKeyRef.current ??= crypto.randomUUID();
    formData.set("idempotencyKey", idempotencyKeyRef.current);
    return placeStorefrontOrder(previousState, formData);
  }, []);
  const [actionState, formAction, isPending] = useActionState(submitOrder, initialActionState);
  const productsById = new Map(products.map((product) => [product.id, product] as const));
  const directProduct = directItem ? productsById.get(directItem.productId) : undefined;
  const directCheckout = Boolean(directProduct);
  const items = directProduct
      ? [{ product: directProduct, quantity: directItem?.quantity ?? 1 }]
      : cart.flatMap((line) => {
        const product = productsById.get(line.productId);
        return product ? [{ product, quantity: line.quantity }] : [];
      });
  const subtotal = items.reduce((sum, { product, quantity }) => sum + product.price * quantity, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const unavailableItems = items.filter(({ product }) => product.isAvailable === false);

  const orderItems = JSON.stringify(items.map(({ product, quantity }) => ({
    productId: product.id,
    quantity,
    expectedPrice: product.price,
  })));

  useEffect(() => {
    if (actionState.orderId && !directCheckout) clearCart();
  }, [actionState.orderId, directCheckout, clearCart]);

  if (actionState.orderId) {
    return (
      <section className="checkout-empty" aria-labelledby="checkout-success-title" role="status">
        <span className="checkout-empty-icon"><Check size={28} aria-hidden="true" /></span>
        <h2 id="checkout-success-title">استلمنا طلبك</h2>
        <p>تم حفظ طلبك للدفع عند الاستلام. سيتواصل فريق رفوف معك لتأكيد التوصيل والتكلفة النهائية.</p>
        <p className="mt-3 text-sm text-muted-foreground">رقم الطلب: <bdi dir="ltr" className="font-mono">{actionState.orderId}</bdi></p>
        <Link className="checkout-primary-button" href="/">العودة إلى المتجر <ArrowLeft size={17} aria-hidden="true" /></Link>
      </section>
    );
  }

  if (!directCheckout && !cartReady) {
    return (
      <div className="checkout-loading" role="status" aria-live="polite">
        <span className="checkout-loading-indicator" aria-hidden="true" />
        <span>جارٍ استعادة سلتك...</span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <section className="checkout-empty" aria-labelledby="checkout-empty-title">
        <span className="checkout-empty-icon"><ShoppingBag size={28} aria-hidden="true" /></span>
        <h2 id="checkout-empty-title">سلتك فارغة</h2>
        <p>أضف المنتجات التي تريدها إلى السلة، ثم عد لإتمام طلبك.</p>
        <Link className="checkout-primary-button" href="/">تصفّح المنتجات <ArrowLeft size={17} aria-hidden="true" /></Link>
      </section>
    );
  }

  return (
    <div className="checkout-layout">
      <form className="checkout-form" action={formAction}>
        <input type="hidden" name="orderItems" value={orderItems} />
        <section className="checkout-panel" aria-labelledby="delivery-heading">
          <div className="checkout-panel-heading">
            <span className="checkout-section-icon"><MapPin size={19} aria-hidden="true" /></span>
            <div>
              <h2 id="delivery-heading">بيانات التوصيل</h2>
              <p>أدخل معلومات تساعدنا على إيصال كتبك إليك.</p>
            </div>
          </div>

          <div className="checkout-fields">
            <label className="checkout-field checkout-field--wide">
              <span>الاسم الكامل <i aria-hidden="true">*</i></span>
              <input name="customerName" type="text" autoComplete="name" placeholder="الاسم الذي نستلم به الطلب" required />
            </label>
            <label className="checkout-field">
              <span>رقم الهاتف <i aria-hidden="true">*</i></span>
              <input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="مثال: 7xxxxxxxx" required />
            </label>
            <label className="checkout-field">
              <span>المحافظة <i aria-hidden="true">*</i></span>
              <select name="governorate" defaultValue="" autoComplete="address-level1" required>
                <option value="" disabled>اختر المحافظة</option>
                {governorates.map((governorate) => <option key={governorate} value={governorate}>{governorate}</option>)}
              </select>
            </label>
            <label className="checkout-field">
              <span>المدينة أو المديرية <i aria-hidden="true">*</i></span>
              <input name="city" type="text" autoComplete="address-level2" placeholder="المدينة أو المديرية" required />
            </label>
            <label className="checkout-field">
              <span>العنوان بالتفصيل <i aria-hidden="true">*</i></span>
              <input name="address" type="text" autoComplete="street-address" placeholder="الحي، الشارع، وأقرب معلم" required />
            </label>
            <label className="checkout-field checkout-field--wide">
              <span>ملاحظات للتوصيل <small>اختياري</small></span>
              <textarea name="deliveryNotes" rows={3} placeholder="أي تفاصيل تساعد المندوب في الوصول إليك" />
            </label>
          </div>
        </section>

        <section className="checkout-panel" aria-labelledby="payment-heading">
          <div className="checkout-panel-heading">
            <span className="checkout-section-icon"><Truck size={19} aria-hidden="true" /></span>
            <div>
              <h2 id="payment-heading">طريقة الدفع</h2>
              <p>اخترنا لك طريقة واضحة تناسب تجربة المتجر الحالية.</p>
            </div>
          </div>
          <label className="checkout-payment-option">
            <input type="radio" name="paymentMethod" value="cash-on-delivery" defaultChecked />
            <span className="checkout-payment-copy">
              <strong>الدفع عند الاستلام</strong>
              <small>ادفع قيمة الطلب عند وصوله إليك.</small>
            </span>
            <span className="checkout-payment-badge">متاح</span>
          </label>
          <p className="checkout-shipping-note"><Truck size={15} aria-hidden="true" /> تكلفة التوصيل تُحدد بحسب منطقتك، وسيتم تأكيدها معك قبل تجهيز الطلب.</p>
        </section>

        <div className="checkout-submit-area">
          <p><ShieldCheck size={16} aria-hidden="true" /> سنحفظ بيانات الطلب لتأكيد التوصيل، والدفع عند الاستلام.</p>
          {actionState.message && (
            <p className="rounded-lg border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive" role="alert">
              {actionState.message}
            </p>
          )}
          {unavailableItems.length > 0 && (
            <p className="rounded-lg bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive" role="alert">
              {directCheckout
                ? <>المنتج «{unavailableItems[0].product.title}» لم يعد متوفرًا. <Link className="font-bold underline" href={`/books/${unavailableItems[0].product.slug}`}>العودة إلى تفاصيله</Link>.</>
                : unavailableItems.length === 1
                  ? `المنتج «${unavailableItems[0].product.title}» غير متوفر. احذفه من السلة قبل المتابعة.`
                  : "توجد منتجات غير متوفرة في طلبك. احذفها قبل المتابعة."}
            </p>
          )}
          <button className="checkout-primary-button checkout-submit-button" type="submit" disabled={unavailableItems.length > 0 || isPending}>
            {isPending ? "جارٍ إرسال الطلب…" : "إرسال الطلب"} <ArrowLeft size={17} aria-hidden="true" />
          </button>
        </div>
      </form>

      <aside className="checkout-summary" aria-labelledby="order-summary-heading">
        <div className="checkout-summary-heading">
          <div>
            <h2 id="order-summary-heading">ملخص طلبك</h2>
            <p>{itemCount} {itemCount === 1 ? "منتج" : "منتجات"} {directCheckout ? "في طلبك" : "في السلة"}</p>
          </div>
          <ShoppingBag size={20} aria-hidden="true" />
        </div>

        <ul className="checkout-items">
          {items.map(({ product, quantity }) => (
            <li className="checkout-item" key={product.id}>
              <div className={`checkout-item-cover ${product.cover}`}>
                {product.coverImage ? (
                  <Image src={product.coverImage} alt={`غلاف ${product.title}`} fill sizes="64px" />
                ) : (
                  <strong>{product.mark ?? product.title}</strong>
                )}
                <span className="checkout-quantity-badge" aria-label={`الكمية ${quantity}`} title={`الكمية ${quantity}`}>
                  {quantity}
                </span>
              </div>
              <div className="checkout-item-info">
                <strong>{product.title}</strong>
                {product.author && <small>{product.author}</small>}
                <b>{formatPrice(product.price * quantity)}</b>
              </div>
            </li>
          ))}
        </ul>

        <div className="checkout-totals">
          <div><span>المجموع الفرعي</span><strong>{formatPrice(subtotal)}</strong></div>
          <div><span>التوصيل</span><strong className="checkout-pending">يُحدد لاحقًا</strong></div>
          <div className="checkout-grand-total"><span>الإجمالي قبل التوصيل</span><strong>{formatPrice(subtotal)}</strong></div>
        </div>
        <Link className="checkout-back-link" href="/">متابعة التسوق</Link>
      </aside>
    </div>
  );
}
