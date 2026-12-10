import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { AdminDataFallback } from "../../_components/admin-data-fallback";
import { CategoryForm } from "../_components/category-form";
import { getAdminCategoryById, getAdminCategoryOptions } from "@/lib/supabase/admin-categories";

export const metadata: Metadata = {
  title: "تعديل التصنيف | إدارة رفوف",
  robots: { index: false, follow: false },
};

type AdminCategoryPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditAdminCategoryPage({ params }: AdminCategoryPageProps) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
      <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/admin/categories">
        <ArrowRight size={17} aria-hidden="true" />
        العودة إلى التصنيفات
      </Link>
      <header className="mb-6 mt-5">
        <p className="text-sm font-semibold text-primary">كتالوج المتجر</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">تعديل التصنيف</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">عدّل الاسم والصورة والترتيب والعلاقات الهرمية. يبقى الرابط ثابتًا بعد الإنشاء.</p>
      </header>
      <Suspense fallback={<AdminDataFallback kind="form" label="جارٍ تحميل بيانات التصنيف" />}>
        <EditCategoryForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditCategoryForm({ params }: AdminCategoryPageProps) {
  await connection();
  const { id } = await params;
  const [category, categories] = await Promise.all([
    getAdminCategoryById(id),
    getAdminCategoryOptions(),
  ]);
  if (!category) notFound();

  return <CategoryForm categories={categories} category={category} />;
}
