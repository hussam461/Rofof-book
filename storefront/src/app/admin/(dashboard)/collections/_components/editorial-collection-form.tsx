"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Plus, Search, Save, Trash2 } from "lucide-react";
import {
  saveAdminEditorialCollection,
  searchEditorialCollectionProducts,
  type CollectionProductSearchState,
  type EditorialCollectionActionState,
} from "../actions";
import type { AdminCollectionProduct } from "@/lib/supabase/admin-editorial-collections";

type EditableCollection = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  sort_order: number;
  is_published: boolean;
  products: AdminCollectionProduct[];
};

type EditorialCollectionFormProps = {
  collection?: EditableCollection | null;
};

const fieldClassName = "mt-1.5 h-11 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring";
const textareaClassName = "mt-1.5 min-h-28 w-full rounded-lg border border-input bg-background px-3 py-2.5 text-sm leading-6 text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring";
const initialSaveState: EditorialCollectionActionState = { message: null };
const initialSearchState: CollectionProductSearchState = { products: [], message: null };

export function EditorialCollectionForm({ collection }: EditorialCollectionFormProps) {
  const [state, action, pending] = useActionState(saveAdminEditorialCollection, initialSaveState);
  const [products, setProducts] = useState(collection?.products ?? []);
  const [imagePreview, setImagePreview] = useState(collection?.imageUrl ?? null);
  const [removeImage, setRemoveImage] = useState(false);
  const [query, setQuery] = useState("");
  const [searchState, setSearchState] = useState(initialSearchState);
  const [searchPending, setSearchPending] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    if (imagePreview?.startsWith("blob:")) URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    setRemoveImage(false);
    setImagePreview(file ? URL.createObjectURL(file) : collection?.imageUrl ?? null);
  }

  async function handleProductSearch() {
    setSearchPending(true);
    try {
      const result = await searchEditorialCollectionProducts(query);
      setSearchState(result.products.length || result.message
        ? result
        : { products: [], message: "لا توجد منتجات تطابق هذا العنوان." });
    } catch {
      setSearchState({ products: [], message: "تعذّر البحث عن المنتجات. أعد المحاولة." });
    } finally {
      setSearchPending(false);
    }
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    void handleProductSearch();
  }

  function addProduct(product: AdminCollectionProduct) {
    setProducts((current) => current.some((item) => item.id === product.id) ? current : [...current, product]);
  }

  function removeProduct(productId: string) {
    setProducts((current) => current.filter((product) => product.id !== productId));
  }

  function moveProduct(index: number, direction: -1 | 1) {
    setProducts((current) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= current.length) return current;
      const reordered = [...current];
      [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
      return reordered;
    });
  }

  const collectionId = collection?.id ?? state.savedCollectionId;

  return (
    <form action={action} className="space-y-6">
      {collectionId && <input name="id" type="hidden" value={collectionId} />}
      {products.map((product) => <input key={product.id} name="product_ids" type="hidden" value={product.id} />)}

      <section className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-2" aria-labelledby="collection-content-heading">
        <div className="lg:col-span-2">
          <h2 className="text-lg font-bold text-foreground" id="collection-content-heading">بيانات المجموعة</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">تظهر المجموعة المصوّرة في الصفحة الرئيسية، وتفتح صفحة المنتجات المرتبطة بها.</p>
        </div>

        <label className="block text-sm font-semibold text-foreground lg:col-span-2">
          اسم المجموعة <span className="text-destructive" aria-hidden="true">*</span>
          <input className={fieldClassName} name="name" type="text" defaultValue={collection?.name ?? ""} maxLength={120} autoComplete="off" required />
        </label>

        <label className="block text-sm font-semibold text-foreground lg:col-span-2">
          وصف المجموعة <span className="font-normal text-muted-foreground">(اختياري)</span>
          <textarea className={textareaClassName} name="description" defaultValue={collection?.description ?? ""} maxLength={1000} />
        </label>

        <label className="block text-sm font-semibold text-foreground">
          ترتيب الظهور
          <input className={fieldClassName} name="sort_order" type="number" min="0" max="2147483647" step="1" defaultValue={collection?.sort_order ?? 0} inputMode="numeric" required />
          <span className="mt-1 block text-xs font-normal leading-5 text-muted-foreground">تظهر المجموعات ذات الرقم الأصغر أولًا.</span>
        </label>
      </section>

      <section className="grid gap-5 rounded-2xl border border-border bg-card p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_220px]" aria-labelledby="collection-image-heading">
        <div>
          <h2 className="text-lg font-bold text-foreground" id="collection-image-heading">صورة المجموعة</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">JPG أو PNG أو WebP، بحد أقصى 2 ميجابايت. الصورة مطلوبة لعرض المجموعة في الرئيسية.</p>
          <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-within:ring-2 focus-within:ring-ring">
            <ImagePlus size={17} aria-hidden="true" />
            <span>{imagePreview ? "اختيار صورة أخرى" : "اختيار صورة"}</span>
            <input ref={imageInputRef} className="sr-only" name="image" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={handleImageChange} />
          </label>
          {collection?.imageUrl && (
            <label className="mt-3 flex w-fit items-center gap-2 text-sm text-muted-foreground">
              <input className="size-4 accent-primary" name="remove_image" type="checkbox" checked={removeImage} onChange={(event) => {
                setRemoveImage(event.currentTarget.checked);
                if (event.currentTarget.checked) {
                  if (imageInputRef.current) imageInputRef.current.value = "";
                  setImagePreview(null);
                } else setImagePreview(collection.imageUrl);
              }} />
              إزالة الصورة الحالية
            </label>
          )}
          <p className="mt-2 text-xs leading-5 text-muted-foreground">لن يُحذف ملف الصورة إذا كان مستخدمًا في موضع آخر.</p>
        </div>

        <div className="relative mx-auto aspect-[16/9] w-full max-w-64 overflow-hidden rounded-xl border border-border bg-muted" aria-label="معاينة صورة المجموعة">
          {imagePreview ? (
            <Image className="object-cover" src={imagePreview} alt="معاينة صورة المجموعة" fill sizes="256px" unoptimized />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
              <ImagePlus size={28} aria-hidden="true" />
              <span className="text-xs">لا توجد صورة</span>
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6" aria-labelledby="collection-products-heading">
        <div>
          <h2 className="text-lg font-bold text-foreground" id="collection-products-heading">منتجات المجموعة</h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">ابحث بعنوان المنتج، ثم أضفه ورتّب ظهوره في صفحة المجموعة.</p>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="collection-product-search">ابحث عن منتج بالعنوان</label>
          <input
            className={fieldClassName.replace("mt-1.5 ", "")}
            id="collection-product-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            onKeyDown={handleSearchKeyDown}
            placeholder="ابحث بعنوان المنتج"
            autoComplete="off"
          />
          <button className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-border px-4 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60" type="button" onClick={() => void handleProductSearch()} disabled={searchPending || query.trim().length < 2} aria-busy={searchPending}>
            <Search size={16} aria-hidden="true" />
            {searchPending ? "جارٍ البحث…" : "بحث"}
          </button>
        </div>

        {searchState.message && <p className="mt-2 text-sm text-muted-foreground" role="status">{searchState.message}</p>}
        {searchState.products.length > 0 && (
          <ul className="mt-3 grid list-none gap-2 p-0 sm:grid-cols-2">
            {searchState.products.map((product) => {
              const selected = products.some((item) => item.id === product.id);
              return (
                <li key={product.id}>
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border p-3">
                    <ProductThumbnail product={product} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{product.title}</p>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">{product.author || "دون مؤلف"}{product.is_published ? " · منشور" : " · مسودة"}</p>
                    </div>
                    <button className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border px-3 text-xs font-semibold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60" type="button" onClick={() => addProduct(product)} disabled={selected}>
                      <Plus size={15} aria-hidden="true" />
                      {selected ? "مضاف" : "إضافة"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <div className="mt-6">
          <h3 className="text-sm font-bold text-foreground">الترتيب الحالي <span className="font-normal text-muted-foreground">({products.length})</span></h3>
          {products.length ? (
            <ol className="mt-3 grid list-none gap-2 p-0">
              {products.map((product, index) => (
                <li key={product.id}>
                  <div className="flex min-w-0 items-center gap-3 rounded-xl border border-border bg-background p-3">
                    <ProductThumbnail product={product} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{product.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">{product.is_published ? "منشور" : "مسودة"} · ترتيب {index + 1}</p>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button className="grid size-10 place-items-center rounded-lg border border-border text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40" type="button" aria-label={`رفع ${product.title} في الترتيب`} onClick={() => moveProduct(index, -1)} disabled={index === 0}>
                        <ArrowUp size={16} aria-hidden="true" />
                      </button>
                      <button className="grid size-10 place-items-center rounded-lg border border-border text-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40" type="button" aria-label={`خفض ${product.title} في الترتيب`} onClick={() => moveProduct(index, 1)} disabled={index === products.length - 1}>
                        <ArrowDown size={16} aria-hidden="true" />
                      </button>
                      <button className="grid size-10 place-items-center rounded-lg border border-destructive/25 text-destructive hover:bg-destructive/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" type="button" aria-label={`إزالة ${product.title} من المجموعة`} onClick={() => removeProduct(product.id)}>
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-3 rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">لم تضف منتجات إلى المجموعة بعد.</p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6" aria-label="حالة المجموعة">
          <label className="flex min-h-12 items-start gap-3 rounded-xl border border-border p-4">
            <input className="mt-1 size-4 accent-primary" name="is_published" type="checkbox" defaultChecked={collection?.is_published ?? false} />
            <span>
              <span className="block text-sm font-semibold text-foreground">نشر المجموعة في المتجر</span>
              <span className="mt-1 block text-xs leading-5 text-muted-foreground">تتطلب المجموعة المنشورة صورة ومنتجًا منشورًا واحدًا على الأقل.</span>
            </span>
          </label>
          {collection && <p className="mt-3 text-xs leading-5 text-muted-foreground">الرابط الثابت: <bdi dir="ltr">/collections/{collection.slug}</bdi></p>}
          {!collection && state.savedSlug && <p className="mt-3 text-xs leading-5 text-muted-foreground">الرابط الثابت: <bdi dir="ltr">/collections/{state.savedSlug}</bdi></p>}
      </section>

      {state.message && <p className="rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive" role="alert">{state.message}</p>}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-60" type="submit" disabled={pending} aria-busy={pending}>
          <Save size={17} aria-hidden="true" />
          {pending ? "جارٍ الحفظ…" : collection || state.savedCollectionId ? "حفظ التعديلات" : "إضافة المجموعة"}
        </button>
      </div>
    </form>
  );
}

function ProductThumbnail({ product }: { product: AdminCollectionProduct }) {
  return (
    <span className="relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-muted text-xs font-bold text-primary" aria-hidden="true">
      {product.coverUrl ? <Image className="object-cover" src={product.coverUrl} alt="" fill sizes="48px" /> : product.title.slice(0, 1)}
    </span>
  );
}
