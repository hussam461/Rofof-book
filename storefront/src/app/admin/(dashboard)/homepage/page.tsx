import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminDataFallback } from "../_components/admin-data-fallback";
import { HomepageSectionsEditor } from "./_components/homepage-sections-editor";
import { getAdminHomepageSections } from "@/lib/supabase/admin-homepage-sections";

export const metadata: Metadata = {
  title: "ترتيب الصفحة الرئيسية | إدارة رفوف",
  robots: { index: false, follow: false },
};

type HomepageAdminPageProps = {
  searchParams: Promise<{ status?: string }>;
};

const statusMessages: Record<string, { text: string; tone: "success" | "error" | "info" }> = {
  saved: { text: "حُفظ ترتيب الصفحة الرئيسية.", tone: "success" },
  conflict: { text: "تغيّرت القائمة منذ تحميلها. راجع الترتيب الحالي ثم أعد المحاولة.", tone: "info" },
  invalid: { text: "الطلب غير صالح. أعد تحميل الصفحة وحاول مجددًا.", tone: "error" },
  too_many: { text: "تعذّر حفظ الترتيب لأن القائمة تجاوزت الحد التشغيلي البالغ 500 قسم.", tone: "error" },
  error: { text: "تعذّر حفظ الترتيب. أعد تحميل الصفحة وحاول مجددًا.", tone: "error" },
};

export default function HomepageAdminPage({ searchParams }: HomepageAdminPageProps) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:py-10">
      <header className="mb-6">
        <p className="text-sm font-semibold text-primary">إعدادات المتجر</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-foreground">ترتيب الصفحة الرئيسية</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
          تُضاف الأقسام الرئيسية والمجموعات المصوّرة تلقائيًا. رتّبها بالسحب أو حدّد موضعًا مباشرًا، ثم احفظ التغييرات.
        </p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">يمكن حفظ ترتيب ما يصل إلى 500 قسم في الصفحة الرئيسية.</p>
      </header>
      <Suspense fallback={<AdminDataFallback kind="list" label="جارٍ تحميل ترتيب الصفحة" />}>
        <HomepageSectionsResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function HomepageSectionsResults({ searchParams }: HomepageAdminPageProps) {
  await connection();
  const [{ sections }, query] = await Promise.all([
    getAdminHomepageSections(),
    searchParams,
  ]);
  const status = query.status ?? "";
  const notice = Object.hasOwn(statusMessages, status) ? statusMessages[status] : null;

  return (
    <div className="space-y-5">
      {notice && (
        <p
          className={notice.tone === "success"
            ? "rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm leading-6 text-primary"
            : notice.tone === "error"
              ? "rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-sm leading-6 text-destructive"
              : "rounded-xl border border-border bg-muted px-4 py-3 text-sm leading-6 text-foreground"}
          role={notice.tone === "error" ? "alert" : "status"}
        >
          {notice.text}
        </p>
      )}

      <HomepageSectionsEditor sections={sections} />
    </div>
  );
}
