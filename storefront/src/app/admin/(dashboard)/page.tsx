import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, ClipboardList, FolderTree, Layers, PackagePlus, PanelsTopLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "لوحة الإدارة | رفوف",
  robots: { index: false, follow: false },
};

export default function AdminDashboardPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-14">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-bold text-primary">
          <CheckCircle2 size={15} aria-hidden="true" />
          حساب مدير موثّق
        </span>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground">لوحة الإدارة</h1>
        <p className="mt-3 text-base leading-8 text-muted-foreground">مرحبًا بك في لوحة إدارة رفوف. أدر المنتجات وتصنيفات المتجر ومجموعاته وراجع طلبات العملاء من هنا.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/products">
            <PackagePlus size={18} aria-hidden="true" />
            إدارة المنتجات
            <ArrowLeft size={16} aria-hidden="true" />
          </Link>
          <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-bold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/categories">
            <FolderTree size={18} aria-hidden="true" />
            إدارة التصنيفات
          </Link>
          <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-bold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/collections">
            <Layers size={18} aria-hidden="true" />
            إدارة المجموعات
          </Link>
          <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-bold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/homepage">
            <PanelsTopLeft size={18} aria-hidden="true" />
            ترتيب الصفحة الرئيسية
          </Link>
          <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-bold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/orders">
            <ClipboardList size={18} aria-hidden="true" />
            مراجعة الطلبات
          </Link>
        </div>
      </div>
    </main>
  );
}
