import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@kitchen/shared";
import { getSupabasePublicEnv } from "@/lib/env";

const ALLOWED_NEXT_PATHS = new Set(["/onboarding", "/reset-password", "/dashboard"]);

function safeNextPath(searchParams: URLSearchParams): string {
  const requested = searchParams.get("next");
  if (requested && ALLOWED_NEXT_PATHS.has(requested)) return requested;
  return "/onboarding";
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = safeNextPath(searchParams);
  const redirectUrl = `${origin}${next}`;

  const { url, anonKey } = getSupabasePublicEnv();

  // Cookies from exchangeCodeForSession / verifyOtp must be written onto this response.
  let response = NextResponse.redirect(redirectUrl);

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        response = NextResponse.redirect(redirectUrl);
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
      },
    },
  });

  const code = searchParams.get("code");
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
    }
    return response;
  }

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    if (error) {
      return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
    }
    return response;
  }

  return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent("Auth link invalid or expired")}`);
}