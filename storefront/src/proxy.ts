import type { NextRequest } from "next/server";
import { updateSupabaseAuthSession } from "@/lib/supabase/update-auth-session";

export function proxy(request: NextRequest) {
  return updateSupabaseAuthSession(request);
}

export const config = {
  matcher: ["/admin/:path*"],
};
