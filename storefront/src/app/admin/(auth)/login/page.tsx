import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpenText, ShieldCheck } from "lucide-react";
import { AdminLoginForm } from "@/app/admin/_components/login-form";
import { getSupabasePublicConfig } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "دخول الإدارة | رفوف",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  const isConfigured = getSupabasePublicConfig() !== null;

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10" dir="rtl">
      <section className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8" aria-labelledby="admin-login-title">
        <Link className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-foreground focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring" href="/">
          <ArrowRight size={17} aria-hidden="true" />
          العودة إلى المتجر
        </Link>

        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground">
            <BookOpenText size={24} aria-hidden="true" />
          </span>
          <div>
            <p className="m-0 text-xs font-semibold text-muted-foreground">ROFOF BOOK</p>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground" id="admin-login-title">
              دخول الإدارة
            </h1>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2 rounded-lg bg-muted px-3 py-3 text-sm leading-6 text-muted-foreground">
          <ShieldCheck className="mt-0.5 shrink-0 text-primary" size={18} aria-hidden="true" />
          <p className="m-0">الدخول متاح لحسابات المديرين المصرّح بها فقط.</p>
        </div>

        <AdminLoginForm isConfigured={isConfigured} />
      </section>
    </main>
  );
}
