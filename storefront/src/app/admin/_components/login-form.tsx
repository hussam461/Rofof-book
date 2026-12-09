"use client";

import { useActionState } from "react";
import { loginStoreAdmin, type AdminLoginState } from "@/app/admin/actions";

const initialState: AdminLoginState = { message: null };

export function AdminLoginForm({ isConfigured }: { isConfigured: boolean }) {
  const [state, action, pending] = useActionState(loginStoreAdmin, initialState);

  return (
    <form action={action} className="mt-7 space-y-5">
      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground" htmlFor="admin-email">
          البريد الإلكتروني
        </label>
        <input
          autoComplete="username"
          className="h-12 w-full rounded-lg border border-input bg-background px-3 text-left text-base text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
          dir="ltr"
          id="admin-email"
          name="email"
          type="email"
          autoCapitalize="none"
          autoCorrect="off"
          required
          disabled={!isConfigured || pending}
        />
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold text-foreground" htmlFor="admin-password">
          كلمة المرور
        </label>
        <input
          autoComplete="current-password"
          className="h-12 w-full rounded-lg border border-input bg-background px-3 text-left text-base text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-60"
          dir="ltr"
          id="admin-password"
          name="password"
          type="password"
          required
          disabled={!isConfigured || pending}
        />
      </div>

      {state.message && (
        <p className="rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2 text-sm leading-6 text-destructive" role="alert">
          {state.message}
        </p>
      )}

      {!isConfigured && !state.message && (
        <p className="rounded-lg border border-border bg-muted px-3 py-2 text-sm leading-6 text-muted-foreground" role="status">
          يلزم إعداد متغيرات Supabase في البيئة لتفعيل تسجيل دخول المدير.
        </p>
      )}

      <button
        className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-wait disabled:opacity-65"
        type="submit"
        disabled={!isConfigured || pending}
        aria-busy={pending}
      >
        {pending ? "جارٍ التحقق…" : "تسجيل الدخول"}
      </button>
    </form>
  );
}
