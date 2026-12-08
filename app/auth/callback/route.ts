import { NextResponse, type NextRequest } from "next/server";
import { getSiteOrigin } from "@/lib/site-url";
import { getSupabaseConfig } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

function getSiteUrl() {
  return new URL(getSiteOrigin() ?? "http://localhost:3000");
}

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const siteUrl = getSiteUrl();

  if (!code || !getSupabaseConfig()) {
    return NextResponse.redirect(new URL("/auth/sign-in?error=confirmation", siteUrl));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(new URL("/auth/sign-in?error=confirmation", siteUrl));
  }

  const nextPath =
    request.nextUrl.searchParams.get("next") === "/auth/update-password"
      ? "/auth/update-password"
      : "/";
  return NextResponse.redirect(new URL(nextPath, siteUrl));
}
