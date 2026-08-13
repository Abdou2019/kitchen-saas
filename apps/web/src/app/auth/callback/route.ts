import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Only allow redirecting to known-safe internal paths after the auth exchange
// (never redirect based on an unvalidated "next" param).
const ALLOWED_NEXT_PATHS = new Set(["/onboarding", "/reset-password"]);

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  const requestedNext = searchParams.get("next");
  const next = requestedNext && ALLOWED_NEXT_PATHS.has(requestedNext) ? requestedNext : "/onboarding";

  return NextResponse.redirect(`${origin}${next}`);
}
