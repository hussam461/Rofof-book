import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { AdminDataFallback } from "../../_components/admin-data-fallback";
import { ProductForm } from "../_components/product-form";
import { getAdminProductById } from "@/lib/supabase/admin-products";
import { getAdminCategoryOptions } from "@/lib/supabase/admin-categories";

export const metadata: Metadata = {
  title: "تعديل المنتج | إدارة رفوف",
  robots: { index: false, follow: false },
};

type AdminProductPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditAdminProductPage({ params }: AdminProductPageProps) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
      <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/admin/products">
        <ArrowRight size={17} aria-hidden="true" />
        العودة إلى المنتجات
      </Link>
      <header className="mb-6 mt-5">
        <p className="text-sm font-semibold text-primary">كتالوج المتجر</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">تعديل المنتج</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">الرابط العام ثابت بعد إنشاء المنتج للمحافظة على الروابط المنشورة.</p>
      </header>
      <Suspense fallback={<AdminDataFallback kind="form" label="جارٍ تحميل بيانات المنتج" />}>
        <EditProductForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditProductForm({ params }: AdminProductPageProps) {
  await connection();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getAdminProductById(id),
    getAdminCategoryOptions(),
  ]);
  if (!product) notFound();

  return <ProductForm key={product.updated_at} product={product} categories={categories} />;
}
