import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { AdminDataFallback } from "../../_components/admin-data-fallback";
import { ProductForm } from "../_components/product-form";
import { getAdminCategoryOptions } from "@/lib/supabase/admin-categories";

export const metadata: Metadata = {
  title: "إضافة منتج | إدارة رفوف",
  robots: { index: false, follow: false },
};

export default function NewAdminProductPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
      <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/admin/products">
        <ArrowRight size={17} aria-hidden="true" />
        العودة إلى المنتجات
      </Link>
      <header className="mb-6 mt-5">
        <p className="text-sm font-semibold text-primary">كتالوج المتجر</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">إضافة منتج</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">يُنشأ رابط المنتج تلقائيًا من عنوانه، ويمكن تعديل بياناته لاحقًا.</p>
      </header>
      <Suspense fallback={<AdminDataFallback kind="form" label="جارٍ تحميل خيارات المنتج" />}>
        <NewProductForm />
      </Suspense>
    </main>
  );
}

async function NewProductForm() {
  await connection();
  const categories = await getAdminCategoryOptions();
  return <ProductForm categories={categories} />;
}
