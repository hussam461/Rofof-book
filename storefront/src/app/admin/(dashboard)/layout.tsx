import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { BookOpen, ClipboardList, FolderTree, Layers, LogOut, PanelsTopLeft } from "lucide-react";
import { logoutStoreAdmin } from "@/app/admin/actions";
import { requireStoreAdmin } from "@/lib/supabase/admin-auth";

function AdminLoading() {
  return (
    <main className="mx-auto flex min-h-64 w-full max-w-6xl items-center justify-center px-4 py-10" role="status">
      <span className="text-sm font-medium text-muted-foreground">جارٍ التحقق من جلسة الإدارة…</span>
    </main>
  );
}

async function AdminDashboardContent({ children }: { children: ReactNode }) {
  await connection();
  const admin = await requireStoreAdmin();

  return (
    <div className="min-h-screen bg-background" dir="rtl">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex min-h-16 w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2 sm:gap-4 sm:py-0">
          <div className="flex min-w-0 flex-wrap items-center gap-2 sm:gap-5">
            <div className="min-w-0">
              <Link className="font-extrabold text-foreground focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/admin">
                إدارة رفوف
              </Link>
              {admin.email && <p className="mt-0.5 truncate text-xs text-muted-foreground">{admin.email}</p>}
            </div>
            <Link className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/products">
              <BookOpen size={17} aria-hidden="true" />
              المنتجات
            </Link>
            <Link className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/categories">
              <FolderTree size={17} aria-hidden="true" />
              التصنيفات
            </Link>
            <Link className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/collections">
              <Layers size={17} aria-hidden="true" />
              المجموعات
            </Link>
            <Link className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/homepage">
              <PanelsTopLeft size={17} aria-hidden="true" />
              ترتيب الرئيسية
            </Link>
            <Link className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" href="/admin/orders">
              <ClipboardList size={17} aria-hidden="true" />
              الطلبات
            </Link>
          </div>
          <form action={logoutStoreAdmin}>
            <button
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-semibold text-foreground transition hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              type="submit"
            >
              <LogOut size={16} aria-hidden="true" />
              تسجيل الخروج
            </button>
          </form>
        </div>
      </header>
      {children}
    </div>
  );
}

export default function AdminDashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminDashboardContent>{children}</AdminDashboardContent>
    </Suspense>
  );
}
