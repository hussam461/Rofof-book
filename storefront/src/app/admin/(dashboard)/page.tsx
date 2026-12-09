import type { Metadata } from "next";
import { CheckCircle2 } from "lucide-react";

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
        <p className="mt-3 text-base leading-8 text-muted-foreground">مرحبًا بك في لوحة إدارة رفوف.</p>
      </div>
    </main>
  );
}
