"use server";

import { redirect } from "next/navigation";
import { getStoreAdminIdentity } from "@/lib/supabase/admin-auth";
import { createSupabaseAuthServerClient } from "@/lib/supabase/auth-server";
import { getSupabasePublicConfig } from "@/lib/supabase/server";

export type AdminLoginState = {
  message: string | null;
};

export async function loginStoreAdmin(
  _previousState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return { message: "أدخل البريد الإلكتروني وكلمة المرور." };
  }

  if (!getSupabasePublicConfig()) {
    return { message: "إعداد Supabase غير مكتمل. أضف إعدادات مشروع التطوير أولًا." };
  }

  let isAuthorizedAdmin = false;

  try {
    const supabase = await createSupabaseAuthServerClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      return { message: "تعذر تسجيل الدخول. تحقق من البريد الإلكتروني وكلمة المرور." };
    }

    isAuthorizedAdmin = Boolean(await getStoreAdminIdentity(supabase));
    if (!isAuthorizedAdmin) {
      await supabase.auth.signOut();
      return {
        message: "هذا الحساب غير مخوّل للإدارة، أو أن إعداد صلاحية المدير في قاعدة التطوير غير مكتمل.",
      };
    }
  } catch {
    return {
      message: "تعذر التحقق من صلاحية المدير. تأكد من تطبيق Migration الإدارة وإعداد Supabase.",
    };
  }

  if (isAuthorizedAdmin) redirect("/admin");
  return { message: "تعذر تسجيل الدخول. حاول مرة أخرى." };
}

export async function logoutStoreAdmin() {
  if (getSupabasePublicConfig()) {
    const supabase = await createSupabaseAuthServerClient();
    await supabase.auth.signOut();
  }

  redirect("/admin/login");
}
