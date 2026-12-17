import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ClipboardList, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { AdminDataFallback } from "../_components/admin-data-fallback";
import { formatPrice } from "@/lib/storefront/format-price";
import {
  ADMIN_ORDER_PAGE_SIZE,
  getAdminOrders,
  type AdminOrderFilters,
  type AdminOrderStatus,
} from "@/lib/supabase/admin-orders";

export const metadata: Metadata = {
  title: "الطلبات | إدارة رفوف",
  robots: { index: false, follow: false },
};

type OrdersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const statuses: ReadonlyArray<{ value: AdminOrderStatus; label: string }> = [
  { value: "pending", label: "جديد" },
  { value: "confirmed", label: "مؤكد" },
  { value: "preparing", label: "قيد التجهيز" },
  { value: "shipped", label: "تم الشحن" },
  { value: "delivered", label: "تم التوصيل" },
  { value: "cancelled", label: "ملغي" },
];

const statusLabels: Record<AdminOrderStatus, string> = Object.fromEntries(
  statuses.map(({ value, label }) => [value, label]),
) as Record<AdminOrderStatus, string>;

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function parseFilters(params: Record<string, string | string[] | undefined>): AdminOrderFilters {
  const requestedPage = Number(firstValue(params.page));
  const requestedStatus = firstValue(params.status);
  const status = statuses.some((item) => item.value === requestedStatus)
    ? requestedStatus as AdminOrderStatus
    : "all";

  return {
    page: Number.isSafeInteger(requestedPage) ? Math.min(Math.max(requestedPage, 1), 10000) : 1,
    status,
  };
}

function ordersHref(filters: AdminOrderFilters, page: number) {
  const params = new URLSearchParams();
  if (filters.status !== "all") params.set("status", filters.status);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/orders?${query}` : "/admin/orders";
}

function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat("ar-YE", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Aden",
  }).format(new Date(value));
}

export default function AdminOrdersPage({ searchParams }: OrdersPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6">
        <p className="text-sm font-semibold text-primary">إدارة المتجر</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">الطلبات</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">راجع طلبات الدفع عند الاستلام وتفاصيلها. عرض الطلبات هنا للقراءة فقط.</p>
      </header>
      <Suspense fallback={<AdminDataFallback kind="list" label="جارٍ تحميل الطلبات" />}>
        <OrderResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function OrderResults({ searchParams }: OrdersPageProps) {
  await connection();
  const filters = parseFilters(await searchParams);
  const result = await getAdminOrders(filters);

  return (
    <>
      <form action="/admin/orders" method="get" className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-end sm:justify-between">
        <label className="block text-sm font-semibold text-foreground sm:min-w-64">
          حالة الطلب
          <select className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="status" defaultValue={filters.status}>
            <option value="all">كل الحالات</option>
            {statuses.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" type="submit">
          <Search size={16} aria-hidden="true" /> تطبيق
        </button>
      </form>

      {result.orders.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center" aria-live="polite">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-primary"><ClipboardList size={22} aria-hidden="true" /></span>
          <h2 className="mt-4 text-lg font-bold text-foreground">{filters.status === "all" ? "لا توجد طلبات بعد" : "لا توجد طلبات بهذه الحالة"}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">ستظهر هنا الطلبات التي يرسلها العملاء بعد إتمام الطلب.</p>
          {filters.status !== "all" && <Link className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted" href="/admin/orders">عرض كل الطلبات</Link>}
        </section>
      ) : (
        <>
          <ul className="grid list-none gap-3 p-0">
            {result.orders.map((order) => (
              <li key={order.id}>
                <Link prefetch={false} className="grid gap-3 rounded-xl border border-border bg-card p-4 transition hover:border-primary/30 hover:bg-card/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center" href={`/admin/orders/${order.id}`}>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-sm font-bold text-foreground">{order.customer_name}</h2>
                      <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary">{statusLabels[order.status as AdminOrderStatus] ?? "حالة غير معروفة"}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground" dir="ltr">{order.phone}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{order.governorate} · {order.city} · {formatOrderDate(order.created_at)}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 sm:justify-end">
                    <span className="text-sm font-bold text-foreground">{formatPrice(order.subtotal_yer)}</span>
                    <span className="text-xs font-semibold text-primary">التفاصيل <ChevronLeft size={15} className="inline" aria-hidden="true" /></span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          <nav className="mt-5 flex items-center justify-between gap-3" aria-label="التنقل بين صفحات الطلبات">
            <span className="text-xs text-muted-foreground">صفحة {filters.page} · حتى {ADMIN_ORDER_PAGE_SIZE} طلبًا</span>
            <div className="flex gap-2">
              <Link aria-disabled={!result.hasPreviousPage} className={`inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm font-semibold ${result.hasPreviousPage ? "text-foreground hover:bg-muted" : "pointer-events-none text-muted-foreground opacity-50"}`} href={ordersHref(filters, Math.max(filters.page - 1, 1))} tabIndex={result.hasPreviousPage ? undefined : -1}>
                <ChevronRight size={16} aria-hidden="true" /> السابقة
              </Link>
              <Link aria-disabled={!result.hasNextPage} className={`inline-flex min-h-10 items-center gap-1 rounded-lg border border-border px-3 text-sm font-semibold ${result.hasNextPage ? "text-foreground hover:bg-muted" : "pointer-events-none text-muted-foreground opacity-50"}`} href={ordersHref(filters, filters.page + 1)} tabIndex={result.hasNextPage ? undefined : -1}>
                التالية <ChevronLeft size={16} aria-hidden="true" />
              </Link>
            </div>
          </nav>
        </>
      )}
    </>
  );
}
