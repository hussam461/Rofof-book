"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useState, type ChangeEvent } from "react";
import { FolderTree, ImagePlus, Save } from "lucide-react";
import { saveAdminProduct, type ProductSaveState } from "../actions";
import type { Tables } from "@/lib/supabase/database.types";
import type { AdminCategoryOption } from "@/lib/supabase/admin-categories";
import { flattenCategoryTree } from "@/lib/storefront/category-tree";

type EditableProduct = Tables<"products"> & { coverUrl: string | null; categoryIds: string[] };

type ProductFormProps = {
  product?: EditableProduct | null;
  categories: AdminCategoryOption[];
};

const fieldClassName = "mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring";
const textareaClassName = "mt-1.5 min-h-32 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring";
const initialState: ProductSaveState = { message: null };

export function ProductForm({ product, categories }: ProductFormProps) {
  const [state, action, pending] = useActionState(saveAdminProduct, initialState);
  const [coverPreview, setCoverPreview] = useState(product?.coverUrl ?? null);
  const [isPublished, setIsPublished] = useState(product?.is_published ?? false);
  const [isAvailable, setIsAvailable] = useState(product?.is_available ?? true);
  const categoryOptions = flattenCategoryTree(categories);

  useEffect(() => () => {
    if (coverPreview?.startsWith("blob:")) URL.revokeObjectURL(coverPreview);
  }, [coverPreview]);

  function handleCoverChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setCoverPreview(file ? URL.createObjectURL(file) : product?.coverUrl ?? null);
  }

  return (
    <form action={action} className="space-y-7">
      {(product?.id ?? state.savedProductId) && <input name="id" type="hidden" value={product?.id ?? state.savedProductId} />}

      <section className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-2" aria-labelledby="product-content-heading">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold text-foreground" id="product-content-heading">بيانات المنتج</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">أدخل المعلومات التي ستظهر للزوار في المتجر.</p>
        </div>

        <label className="block text-sm font-semibold text-foreground lg:col-span-2">
          اسم المنتج <span className="text-destructive" aria-hidden="true">*</span>
          <input className={fieldClassName} name="title" type="text" defaultValue={product?.title ?? ""} maxLength={160} autoComplete="off" required />
        </label>

        <label className="block text-sm font-semibold text-foreground">
          نوع المنتج
          {product ? (
            <>
              <span className={`${fieldClassName} flex items-center font-normal`}>
                {product.product_type === "series" ? "سلسلة" : "كتاب"}
              </span>
              <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">يبقى النوع ثابتًا بعد الإنشاء للحفاظ على مسار المنتج.</span>
            </>
          ) : (
            <select className={fieldClassName} name="product_type" defaultValue="book">
              <option value="book">كتاب</option>
              <option value="series">سلسلة</option>
            </select>
          )}
        </label>

        <label className="block text-sm font-semibold text-foreground">
          المؤلف
          <input className={fieldClassName} name="author" type="text" defaultValue={product?.author ?? ""} maxLength={120} autoComplete="off" />
        </label>

        <label className="block text-sm font-semibold text-foreground lg:col-span-2">
          وصف المنتج
          <textarea className={textareaClassName} name="description" defaultValue={product?.description ?? ""} maxLength={8000} />
        </label>

        <label className="block text-sm font-semibold text-foreground">
          السعر الأساسي (ريال يمني) <span className="text-destructive" aria-hidden="true">*</span>
          <input className={fieldClassName} name="base_price_yer" type="number" min="0" step="1" defaultValue={product?.base_price_yer ?? ""} inputMode="numeric" required />
        </label>

        <label className="block text-sm font-semibold text-foreground">
          نسبة الخصم (%)
          <input className={fieldClassName} name="discount_percent" type="number" min="0" max="100" step="0.01" defaultValue={product?.discount_percent ?? 0} inputMode="decimal" />
          <span className="mt-1 block text-xs font-normal text-muted-foreground">يُحسب السعر النهائي تلقائيًا في المتجر.</span>
        </label>

        <label className="block text-sm font-semibold text-foreground">
          سنة النشر
          <input className={fieldClassName} name="publication_year" type="number" min="1" max="9999" step="1" defaultValue={product?.publication_year ?? ""} inputMode="numeric" />
        </label>

        <label className="block text-sm font-semibold text-foreground">
          عدد الصفحات
          <input className={fieldClassName} name="page_count" type="number" min="1" step="1" defaultValue={product?.page_count ?? ""} inputMode="numeric" />
        </label>

        <label className="block text-sm font-semibold text-foreground lg:col-span-2">
          شارة ترويجية <span className="font-normal text-muted-foreground">(اختياري)</span>
          <input className={fieldClassName} name="promo_badge_label" type="text" defaultValue={product?.promo_badge_label ?? ""} maxLength={32} autoComplete="off" />
          <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">تُخفى الشارة تلقائيًا عندما يكون المنتج غير متوفر.</span>
        </label>
      </section>

      <fieldset className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <legend className="px-2 text-lg font-bold text-foreground">تصنيفات المنتج</legend>
        <p className="-mt-1 text-sm leading-6 text-muted-foreground">يمكن ربط المنتج بأكثر من تصنيف. تظهر للزوار التصنيفات المنشورة فقط.</p>
        {categoryOptions.length ? (
          <ul className="mt-4 grid list-none gap-2 p-0 sm:grid-cols-2">
            {categoryOptions.map(({ category, depth }) => (
              <li key={category.id}>
                <label className="flex min-h-12 items-start gap-3 rounded-xl border border-border p-3" style={{ marginInlineStart: `${Math.min(depth, 4) * 0.5}rem` }}>
                  <input className="mt-1 size-4 shrink-0 accent-primary" name="category_ids" type="checkbox" value={category.id} defaultChecked={product?.categoryIds.includes(category.id) ?? false} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-foreground">{category.name}</span>
                    {!category.is_published && <span className="mt-0.5 block text-xs text-muted-foreground">مسودة — لن يظهر التصنيف للزوار بعد</span>}
                  </span>
                </label>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-border px-4 py-5 text-center">
            <FolderTree className="mx-auto text-muted-foreground" size={22} aria-hidden="true" />
            <p className="mt-2 text-sm font-semibold text-foreground">لم تُنشأ تصنيفات بعد</p>
            <Link className="mt-3 inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-3 text-sm font-semibold text-foreground hover:bg-muted" href="/admin/categories">إدارة التصنيفات</Link>
          </div>
        )}
      </fieldset>

      <section className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_240px]" aria-labelledby="product-cover-heading">
        <div>
          <h2 className="text-lg font-bold text-foreground" id="product-cover-heading">غلاف المنتج</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">الصيغ المدعومة JPG وPNG وWebP، والحد الأقصى 2 ميجابايت.</p>
          <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
            <ImagePlus size={17} aria-hidden="true" />
            <span>{coverPreview ? "اختيار غلاف آخر" : "اختيار الغلاف"}</span>
            <input className="sr-only" name="cover" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={handleCoverChange} />
          </label>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">يلزم وجود غلاف لنشر المنتج. يبقى الغلاف الحالي إن لم تختر ملفًا جديدًا.</p>
        </div>

        <div className="relative mx-auto aspect-[2/3] w-40 overflow-hidden rounded-xl border border-border bg-muted lg:w-full" aria-label="معاينة غلاف المنتج">
          {coverPreview ? (
            <Image className="object-cover" src={coverPreview} alt="معاينة غلاف المنتج" fill sizes="240px" unoptimized />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImagePlus size={28} aria-hidden="true" />
              <span className="text-xs">لا يوجد غلاف بعد</span>
            </div>
          )}
        </div>
      </section>

      <section className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 sm:p-6" aria-label="حالة المنتج">
        <label className="flex min-h-12 items-start gap-3 rounded-xl border border-border p-4">
          <input className="mt-1 size-4 accent-primary" name="is_published" type="checkbox" checked={isPublished} onChange={(event) => setIsPublished(event.currentTarget.checked)} />
          <span>
            <span className="block text-sm font-semibold text-foreground">نشر المنتج في المتجر</span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">المنتج غير المنشور يبقى محفوظًا كمسودة.</span>
          </span>
        </label>
        <label className="flex min-h-12 items-start gap-3 rounded-xl border border-border p-4">
          <input className="mt-1 size-4 accent-primary" name="is_available" type="checkbox" checked={isAvailable} onChange={(event) => setIsAvailable(event.currentTarget.checked)} />
          <span>
            <span className="block text-sm font-semibold text-foreground">متوفر للشراء</span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">عند إيقافه يظهر للزوار كغير متوفر ولا يمكن إضافته للسلة.</span>
          </span>
        </label>
      </section>

      {state.message && (
        <p className="rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive" role="alert">
          {state.message}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={pending}
          aria-busy={pending}
        >
          <Save size={17} aria-hidden="true" />
          {pending ? "جارٍ حفظ المنتج…" : product || state.savedProductId ? "حفظ التعديلات" : "إضافة المنتج"}
        </button>
      </div>
    </form>
  );
}
