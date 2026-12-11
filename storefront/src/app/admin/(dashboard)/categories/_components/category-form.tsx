"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import { ImagePlus, Save } from "lucide-react";
import { flattenCategoryTree, getCategoryDescendantIds } from "@/lib/storefront/category-tree";
import type { AdminCategoryOption } from "@/lib/supabase/admin-categories";
import type { Tables } from "@/lib/supabase/database.types";
import { saveAdminCategory, type CategoryActionState } from "../actions";

type EditableCategory = Tables<"categories"> & { imageUrl: string | null };

type CategoryFormProps = {
  categories: AdminCategoryOption[];
  category?: EditableCategory | null;
};

const fieldClassName = "mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring";
const initialState: CategoryActionState = { message: null };

export function CategoryForm({ categories, category }: CategoryFormProps) {
  const [state, action, pending] = useActionState(saveAdminCategory, initialState);
  const [parentCategoryId, setParentCategoryId] = useState(category?.parent_category_id ?? "");
  const [imagePreview, setImagePreview] = useState(category?.parent_category_id ? category.imageUrl : null);
  const [removeImage, setRemoveImage] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const descendantIds = category ? getCategoryDescendantIds(categories, category.id) : new Set<string>();
  const parentOptions = flattenCategoryTree(categories, new Set([...(category ? [category.id] : []), ...descendantIds]))
    .filter(({ depth }) => depth === 0);
  const hasDescendants = descendantIds.size > 0;
  const canChooseParent = !(category && !category.parent_category_id && hasDescendants);

  useEffect(() => () => {
    if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setRemoveImage(false);
    setImagePreview(file ? URL.createObjectURL(file) : category?.imageUrl ?? null);
  }

  function handleParentCategoryChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextParentCategoryId = event.currentTarget.value;
    setParentCategoryId(nextParentCategoryId);
    if (!nextParentCategoryId) {
      if (imageInputRef.current) imageInputRef.current.value = "";
      setImagePreview(null);
      setRemoveImage(false);
      return;
    }

    if (imageInputRef.current?.files?.[0]) return;
    setImagePreview(removeImage || !category?.parent_category_id ? null : category.imageUrl);
  }

  return (
    <form action={action} className="space-y-6">
      {category && <input name="id" type="hidden" value={category.id} />}

      <section className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-2" aria-labelledby="category-content-heading">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold text-foreground" id="category-content-heading">بيانات التصنيف</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">أنشئ قسمًا رئيسيًا أو تصنيفًا فرعيًا تحته. يسمح النظام بمستويين فقط.</p>
        </div>

        <label className="block text-sm font-semibold text-foreground lg:col-span-2">
          اسم التصنيف <span className="text-destructive" aria-hidden="true">*</span>
          <input className={fieldClassName} name="name" type="text" defaultValue={category?.name ?? ""} maxLength={120} autoComplete="off" required />
        </label>

        <label className="block text-sm font-semibold text-foreground">
          التصنيف الأب
          <select className={fieldClassName} name="parent_category_id" value={parentCategoryId} onChange={handleParentCategoryChange} disabled={!canChooseParent}>
            <option value="">قسم رئيسي</option>
            {parentOptions.map(({ category: option }) => (
              <option key={option.id} value={option.id}>
                {option.name}{option.is_published ? "" : " — مسودة"}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">
            {canChooseParent ? "يمكن اختيار قسم رئيسي فقط؛ لا يمكن إضافة تصنيف داخل تصنيف فرعي." : "لا يمكن تحويل قسم يحتوي تصنيفات فرعية إلى تصنيف فرعي."}
          </span>
        </label>

        <label className="block text-sm font-semibold text-foreground">
          ترتيب الظهور
          <input className={fieldClassName} name="sort_order" type="number" min="0" max="2147483647" step="1" defaultValue={category?.sort_order ?? 0} inputMode="numeric" required />
          <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">تُعرض التصنيفات ذات الرقم الأصغر أولًا.</span>
        </label>

      </section>

      {parentCategoryId && (
        <section className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_220px]" aria-labelledby="category-image-heading">
          <div>
            <h2 className="text-lg font-bold text-foreground" id="category-image-heading">صورة التصنيف الفرعي</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">تظهر الصورة في بطاقة التصنيف الفرعي. JPG أو PNG أو WebP، بحد أقصى 2 ميجابايت.</p>
            <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
              <ImagePlus size={17} aria-hidden="true" />
              <span>{imagePreview ? "اختيار صورة أخرى" : "اختيار صورة"}</span>
              <input ref={imageInputRef} className="sr-only" name="image" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={handleImageChange} />
            </label>
            {category?.parent_category_id && category.imageUrl && (
              <label className="mt-3 flex w-fit items-center gap-2 text-sm text-muted-foreground">
                <input className="size-4 accent-primary" name="remove_image" type="checkbox" checked={removeImage} onChange={(event) => {
                  setRemoveImage(event.currentTarget.checked);
                  if (event.currentTarget.checked) {
                    if (imageInputRef.current) imageInputRef.current.value = "";
                    setImagePreview(null);
                  }
                  else setImagePreview(category.imageUrl);
                }} />
                إزالة الصورة الحالية
              </label>
            )}
            <p className="mt-2 text-xs leading-5 text-muted-foreground">الصورة اختيارية. إزالة الصورة لا تحذف ملفًا تستخدمه عناصر أخرى.</p>
          </div>

          <div className="relative mx-auto aspect-[4/3] w-full max-w-56 overflow-hidden rounded-xl border border-border bg-muted" aria-label="معاينة صورة التصنيف الفرعي">
            {imagePreview ? (
              <Image className="object-cover" src={imagePreview} alt="معاينة صورة التصنيف الفرعي" fill sizes="224px" unoptimized />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImagePlus size={28} aria-hidden="true" />
                <span className="text-xs">لا توجد صورة</span>
              </div>
            )}
          </div>
        </section>
      )}

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6" aria-label="حالة التصنيف">
        <label className="flex min-h-12 items-start gap-3 rounded-xl border border-border p-4">
          <input className="mt-1 size-4 accent-primary" name="is_published" type="checkbox" defaultChecked={category?.is_published ?? false} />
          <span>
            <span className="block text-sm font-semibold text-foreground">نشر التصنيف في المتجر</span>
            <span className="mt-1 block text-xs leading-5 text-muted-foreground">يظهر التصنيف المنشور للزوار. يجب نشر التصنيف الأب قبل نشر التصنيف الفرعي.</span>
          </span>
        </label>
        {category && (
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            الرابط الثابت: <bdi dir="ltr">/categories/{category.slug}</bdi>
          </p>
        )}
      </section>

      {state.message && <p className="rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive" role="alert">{state.message}</p>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60" type="submit" disabled={pending} aria-busy={pending}>
          <Save size={17} aria-hidden="true" />
          {pending ? "جارٍ الحفظ…" : category ? "حفظ التعديلات" : "إضافة التصنيف"}
        </button>
      </div>
    </form>
  );
}
