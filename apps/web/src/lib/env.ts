/**
 * Public Supabase settings — safe to embed in web/mobile clients.
 * Row Level Security enforces tenant boundaries; never ship service_role here.
 */
export function getSupabasePublicEnv(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to apps/web/.env.local.",
    );
  }

  return { url, anonKey };
}