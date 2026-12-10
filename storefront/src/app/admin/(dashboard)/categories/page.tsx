import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FolderTree, Plus } from "lucide-react";
import { AdminDataFallback } from "../_components/admin-data-fallback";
import { DeleteCategoryButton } from "./_components/delete-category-button";
import { flattenCategoryTree } from "@/lib/storefront/category-tree";
import { getAdminCategories } from "@/lib/supabase/admin-categories";

export const metadata: Metadata = {
  title: "التصنيفات | إدارة رفوف",
  robots: { index: false, follow: false },
};

export default function AdminCategoriesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">كتالوج المتجر</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">التصنيفات</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">أنشئ أقسامًا رئيسية وفرعية، ورتّب ظهورها، ثم اربط المنتجات بها من نموذج المنتج.</p>
        </div>
        <Link className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:self-auto" href="/admin/categories/new">
          <Plus size={18} aria-hidden="true" />
          إضافة تصنيف
        </Link>
      </header>
      <Suspense fallback={<AdminDataFallback kind="list" label="جارٍ تحميل التصنيفات" />}>
        <AdminCategoryResults />
      </Suspense>
    </main>
  );
}

async function AdminCategoryResults() {
  await connection();
  const categories = await getAdminCategories();
  const orderedCategories = flattenCategoryTree(categories);

  return (
    <>
      {categories.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-border bg-card px-5 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-primary"><FolderTree size={22} aria-hidden="true" /></span>
          <h2 className="mt-4 text-lg font-bold text-foreground">لا توجد تصنيفات بعد</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">أضف قسمًا رئيسيًا، ثم أنشئ تحته تصنيفات فرعية عند الحاجة.</p>
          <Link className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground" href="/admin/categories/new"><Plus size={17} aria-hidden="true" /> إضافة أول تصنيف</Link>
        </section>
      ) : (
        <ul className="grid list-none gap-3 p-0">
          {orderedCategories.map(({ category, depth }) => (
            <li key={category.id}>
              <article className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5" style={{ marginInlineStart: `${Math.min(depth, 5) * 0.75}rem` }}>
                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                  <div className="relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-border bg-muted text-primary sm:size-16">
                    {category.imageUrl ? <Image className="object-cover" src={category.imageUrl} alt="" fill sizes="64px" /> : <FolderTree size={22} aria-hidden="true" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-sm font-bold text-foreground">{category.name}</h2>
                      <span className={category.is_published ? "rounded-full bg-primary/10 px-2.5 py-1 text-[11px] font-semibold text-primary" : "rounded-full bg-muted px-2.5 py-1 text-[11px] font-semibold text-muted-foreground"}>
                        {category.is_published ? "منشور" : "مسودة"}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground" dir="ltr">/categories/{category.slug}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{category.childCount} تصنيفات فرعية · الترتيب {category.sort_order}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 sm:justify-end">
                  <Link className="inline-flex min-h-10 items-center justify-center rounded-lg border border-border px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href={`/admin/categories/${category.id}`}>تعديل</Link>
                  <DeleteCategoryButton categoryId={category.id} categoryName={category.name} />
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
