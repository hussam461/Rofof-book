import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookOpen, Plus, Search } from "lucide-react";
import { formatPrice } from "@/lib/storefront/format-price";
import { getAdminProducts, ADMIN_PRODUCT_PAGE_SIZE, type AdminProductFilters } from "@/lib/supabase/admin-products";

export const metadata: Metadata = {
  title: "المنتجات | إدارة رفوف",
  robots: { index: false, follow: false },
};

type ProductsSearchParams = Promise<Record<string, string | string[] | undefined>>;

type ProductsPageProps = {
  searchParams: ProductsSearchParams;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

function parseFilters(params: Record<string, string | string[] | undefined>): AdminProductFilters {
  const requestedPage = Number(firstValue(params.page));
  const type = firstValue(params.type);
  const publication = firstValue(params.publication);
  const availability = firstValue(params.availability);

  return {
    query: firstValue(params.q).trim().slice(0, 100),
    page: Number.isSafeInteger(requestedPage) ? Math.min(Math.max(requestedPage, 1), 10000) : 1,
    type: type === "book" || type === "series" ? type : "all",
    publication: publication === "published" || publication === "draft" ? publication : "all",
    availability: availability === "available" || availability === "unavailable" ? availability : "all",
  };
}

function pageHref(filters: AdminProductFilters, page: number) {
  const params = new URLSearchParams();
  if (filters.query) params.set("q", filters.query);
  if (filters.type !== "all") params.set("type", filters.type);
  if (filters.publication !== "all") params.set("publication", filters.publication);
  if (filters.availability !== "all") params.set("availability", filters.availability);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/products?${query}` : "/admin/products";
}

function ProductListLoading() {
  return (
    <div className="grid gap-3" role="status" aria-label="جارٍ تحميل المنتجات">
      {Array.from({ length: 5 }, (_, index) => <div className="h-24 animate-pulse rounded-xl bg-muted" key={index} />)}
    </div>
  );
}

async function ProductResults({ searchParams }: ProductsPageProps) {
  await connection();
  const filters = parseFilters(await searchParams);
  const result = await getAdminProducts(filters);

  return (
    <>
      <form action="/admin/products" className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1.4fr)_repeat(3,minmax(140px,1fr))_auto_auto] xl:items-end" method="get">
        <label className="block text-sm font-semibold text-foreground sm:col-span-2 xl:col-span-1">
          ابحث باسم المنتج
          <span className="relative mt-1.5 block">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={17} aria-hidden="true" />
            <input className="h-11 w-full rounded-lg border border-input bg-background pr-10 pl-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" name="q" type="search" defaultValue={filters.query} maxLength={100} placeholder="اكتب اسم المنتج" />
          </span>
        </label>
        <label className="block text-sm font-semibold text-foreground">
          النوع
          <select className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="type" defaultValue={filters.type}>
            <option value="all">كل الأنواع</option>
            <option value="book">كتاب</option>
            <option value="series">سلسلة</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-foreground">
          النشر
          <select className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="publication" defaultValue={filters.publication}>
            <option value="all">كل الحالات</option>
            <option value="published">منشور</option>
            <option value="draft">مسودة</option>
          </select>
        </label>
        <label className="block text-sm font-semibold text-foreground">
          التوفر
          <select className="mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm font-normal outline-none focus-visible:ring-2 focus-visible:ring-ring" name="availability" defaultValue={filters.availability}>
            <option value="all">كل الحالات</option>
            <option value="available">متوفر</option>
            <option value="unavailable">غير متوفر</option>
          </select>
        </label>
        <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" type="submit">
          <Search size={16} aria-hidden="true" />
          تطبيق
        </button>
        <Link className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/products">
          مسح الفلاتر
        </Link>
      </form>

      {result.products.length === 0 ? (
        <section className="mt-5 rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center" aria-live="polite">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-primary"><BookOpen size={22} aria-hidden="true" /></span>
          <h2 className="mt-4 text-lg font-bold text-foreground">{filters.query || filters.page > 1 ? "لا توجد نتائج مطابقة" : "لا توجد منتجات بعد"}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {filters.query || filters.page > 1 ? "غيّر كلمات البحث أو الفلاتر، أو ارجع إلى الصفحة الأولى." : "أضف أول كتاب أو سلسلة لتبدأ إدارة كتالوج المتجر."}
          </p>
          {filters.query || filters.page > 1 ? (
            <Link className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-border px-4 text-sm font-semibold text-foreground hover:bg-muted" href="/admin/products">عرض كل المنتجات</Link>
          ) : (
            <Link className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground" href="/admin/products/new"><Plus size={17} aria-hidden="true" /> إضافة منتج</Link>
          )}
        </section>
      ) : (
        <>
          <ul className="mt-4 grid list-none gap-3 p-0">
            {result.products.map((product) => (
              <li key={product.id}>
                <Link prefetch={false} className="group grid min-h-28 grid-cols-[64px_minmax(0,1fr)] gap-4 rounded-xl border border-border bg-card p-3 transition hover:border-primary/30 hover:bg-card/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:grid-cols-[64px_minmax(0,1fr)_auto] sm:items-center sm:p-4" href={`/admin/products/${product.id}`}>
                  <div className="relative aspect-[2/3] w-16 overflow-hidden rounded-md border border-border bg-muted">
                    {product.coverUrl ? (
                      <Image className="object-cover" src={product.coverUrl} alt={`غلاف ${product.title}`} fill sizes="64px" />
                    ) : (
                      <span className="grid h-full place-items-center text-muted-foreground"><BookOpen size={21} aria-hidden="true" /></span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-sm font-bold text-foreground group-hover:text-primary">{product.title}</h2>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{product.product_type === "series" ? "سلسلة" : "كتاب"}</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground" dir="ltr">/{product.slug}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <span className={product.is_published ? "rounded-full bg-primary/10 px-2.5 py-1 font-semibold text-primary" : "rounded-full bg-muted px-2.5 py-1 font-semibold text-muted-foreground"}>
                        {product.is_published ? "منشور" : "مسودة"}
                      </span>
                      <span className={product.is_available ? "rounded-full bg-primary/10 px-2.5 py-1 font-semibold text-primary" : "rounded-full bg-destructive/10 px-2.5 py-1 font-semibold text-destructive"}>
                        {product.is_available ? "متوفر" : "غير متوفر"}
                      </span>
                    </div>
                  </div>
                  <strong className="col-start-2 text-sm font-bold text-foreground sm:col-start-auto sm:text-left" dir="ltr">{formatPrice(product.base_price_yer)}</strong>
                </Link>
              </li>
            ))}
          </ul>

          <nav className="mt-5 flex items-center justify-between gap-3" aria-label="صفحات المنتجات">
            <span className="text-xs text-muted-foreground">صفحة {filters.page} · يعرض حتى {ADMIN_PRODUCT_PAGE_SIZE} منتجًا</span>
            <div className="flex gap-2">
              {result.hasPreviousPage && (
                <Link className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted" href={pageHref(filters, filters.page - 1)}>السابقة</Link>
              )}
              {result.hasNextPage && (
                <Link className="inline-flex min-h-10 items-center rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted" href={pageHref(filters, filters.page + 1)}>التالية</Link>
              )}
            </div>
          </nav>
        </>
      )}
    </>
  );
}

export default function AdminProductsPage({ searchParams }: ProductsPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">كتالوج المتجر</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">المنتجات</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">أدر الكتب والسلاسل والأسعار والنشر والتوفر من مكان واحد.</p>
        </div>
        <Link className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:self-auto" href="/admin/products/new">
          <Plus size={18} aria-hidden="true" />
          إضافة منتج
        </Link>
      </header>
      <Suspense fallback={<ProductListLoading />}>
        <ProductResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
