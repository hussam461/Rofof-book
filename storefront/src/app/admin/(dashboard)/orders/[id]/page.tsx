import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, ClipboardList, MapPin, Package, Phone } from "lucide-react";
import { AdminDataFallback } from "../../_components/admin-data-fallback";
import { formatPrice } from "@/lib/storefront/format-price";
import { getAdminOrderById, type AdminOrderStatus } from "@/lib/supabase/admin-orders";

export const metadata: Metadata = {
  title: "تفاصيل الطلب | إدارة رفوف",
  robots: { index: false, follow: false },
};

type OrderDetailPageProps = {
  params: Promise<{ id: string }>;
};

const statusLabels: Record<AdminOrderStatus, string> = {
  pending: "جديد",
  confirmed: "مؤكد",
  preparing: "قيد التجهيز",
  shipped: "تم الشحن",
  delivered: "تم التوصيل",
  cancelled: "ملغي",
};

function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat("ar-YE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Aden",
  }).format(new Date(value));
}

export default function AdminOrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
      <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-primary hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/admin/orders">
        <ArrowRight size={16} aria-hidden="true" /> العودة إلى الطلبات
      </Link>
      <Suspense fallback={<AdminDataFallback kind="list" label="جارٍ تحميل تفاصيل الطلب" />}>
        <OrderDetails params={params} />
      </Suspense>
    </main>
  );
}

async function OrderDetails({ params }: OrderDetailPageProps) {
  await connection();
  const { id } = await params;
  const order = await getAdminOrderById(id);
  if (!order) notFound();

  const status = statusLabels[order.status as AdminOrderStatus] ?? "حالة غير معروفة";

  return (
    <div className="mt-5 space-y-5">
      <header className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <p className="text-sm font-semibold text-primary">تفاصيل الطلب</p>
          <h1 className="mt-1 break-all text-xl font-extrabold tracking-tight text-foreground sm:text-2xl" dir="ltr">{order.id}</h1>
          <p className="mt-2 text-sm text-muted-foreground">تاريخ الطلب: {formatOrderDate(order.created_at)}</p>
        </div>
        <span className="w-fit rounded-full bg-primary/10 px-3 py-1.5 text-sm font-bold text-primary">{status}</span>
      </header>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6" aria-labelledby="order-customer-heading">
        <h2 className="text-lg font-bold text-foreground" id="order-customer-heading">بيانات العميل والتوصيل</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-xs font-semibold text-muted-foreground">اسم العميل</p>
            <p className="mt-1 text-sm font-semibold text-foreground">{order.customer_name}</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground">رقم الهاتف</p>
            <a className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline" href={`tel:${order.phone}`} dir="ltr"><Phone size={15} aria-hidden="true" />{order.phone}</a>
          </div>
          <div className="sm:col-span-2">
            <p className="text-xs font-semibold text-muted-foreground">عنوان التوصيل</p>
            <p className="mt-1 flex items-start gap-2 text-sm leading-6 text-foreground"><MapPin className="mt-1 shrink-0 text-primary" size={16} aria-hidden="true" /><span>{order.governorate}، {order.city}، {order.address}</span></p>
          </div>
          {order.delivery_notes && (
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold text-muted-foreground">ملاحظات التوصيل</p>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-foreground">{order.delivery_notes}</p>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold text-muted-foreground">طريقة الدفع</p>
            <p className="mt-1 text-sm font-semibold text-foreground">الدفع عند الاستلام</p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6" aria-labelledby="order-items-heading">
        <h2 className="flex items-center gap-2 text-lg font-bold text-foreground" id="order-items-heading"><Package size={19} aria-hidden="true" /> المنتجات ({order.items.length})</h2>
        {order.items.length ? (
          <ul className="mt-4 divide-y divide-border">
            {order.items.map((item) => (
              <li className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between" key={item.id}>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{item.product_title}</p>
                  {item.product_author && <p className="mt-1 text-xs text-muted-foreground">{item.product_author}</p>}
                  <p className="mt-1 text-xs text-muted-foreground">الكمية: {item.quantity}</p>
                </div>
                <p className="shrink-0 text-sm font-semibold text-foreground">{formatPrice(item.unit_price_yer * item.quantity)}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-muted-foreground">لا توجد عناصر مسجلة لهذا الطلب.</p>
        )}
        <dl className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-muted-foreground">المجموع الفرعي</dt><dd className="font-bold text-foreground">{formatPrice(order.subtotal_yer)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-muted-foreground">رسوم التوصيل</dt><dd className="font-semibold text-foreground">{order.shipping_fee_yer === null ? "تُحدد لاحقًا" : formatPrice(order.shipping_fee_yer)}</dd></div>
        </dl>
      </section>

      <p className="flex items-start gap-2 rounded-xl border border-border bg-muted px-4 py-3 text-xs leading-5 text-muted-foreground" role="note">
        <ClipboardList className="mt-0.5 shrink-0" size={15} aria-hidden="true" />
        هذه شاشة مراجعة فقط؛ تحديث حالة الطلب ورسوم التوصيل غير متاحين في هذه المرحلة.
      </p>
    </div>
  );
}
