import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { AdminDataFallback } from "../../_components/admin-data-fallback";
import { EditorialCollectionForm } from "../_components/editorial-collection-form";
import { getAdminEditorialCollectionById } from "@/lib/supabase/admin-editorial-collections";

export const metadata: Metadata = {
  title: "تعديل مجموعة | إدارة رفوف",
  robots: { index: false, follow: false },
};

type AdminEditorialCollectionPageProps = {
  params: Promise<{ id: string }>;
};

export default function EditAdminEditorialCollectionPage({ params }: AdminEditorialCollectionPageProps) {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
      <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/admin/collections">
        <ArrowRight size={17} aria-hidden="true" />
        العودة إلى المجموعات
      </Link>
      <header className="mb-6 mt-5">
        <p className="text-sm font-semibold text-primary">كتالوج المتجر</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">تعديل المجموعة</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">عدّل الصورة والمنتجات والترتيب وحالة النشر.</p>
      </header>
      <Suspense fallback={<AdminDataFallback kind="form" label="جارٍ تحميل بيانات المجموعة" />}>
        <EditCollectionForm params={params} />
      </Suspense>
    </main>
  );
}

async function EditCollectionForm({ params }: AdminEditorialCollectionPageProps) {
  await connection();
  const { id } = await params;
  const collection = await getAdminEditorialCollectionById(id);
  if (!collection) notFound();

  return <EditorialCollectionForm key={collection.id} collection={collection} />;
}
