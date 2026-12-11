import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EditorialCollectionForm } from "../_components/editorial-collection-form";

export const metadata: Metadata = {
  title: "إضافة مجموعة | إدارة رفوف",
  robots: { index: false, follow: false },
};

export default function NewAdminEditorialCollectionPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-8 sm:py-10">
      <Link className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/admin/collections">
        <ArrowRight size={17} aria-hidden="true" />
        العودة إلى المجموعات
      </Link>
      <header className="mb-6 mt-5">
        <p className="text-sm font-semibold text-primary">كتالوج المتجر</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">إضافة مجموعة</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">أنشئ مجموعة تحريرية واختر صورتها والمنتجات التي تضمها.</p>
      </header>
      <EditorialCollectionForm />
    </main>
  );
}
