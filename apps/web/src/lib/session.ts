import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBakery, type Bakery } from "@kitchen/shared";
import type { User } from "@supabase/supabase-js";

/**
 * Memoized per-request: layout.tsx and the page it wraps both call this,
 * but auth.getUser() and the bakery lookup only hit the network once.
 */
export const getCurrentSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, bakery: null };

  const bakery = await getBakery(supabase);
  return { supabase, user, bakery };
});

export async function requireUser() {
  const { supabase, user } = await getCurrentSession();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function requireBakery(): Promise<{
  supabase: Awaited<ReturnType<typeof getCurrentSession>>["supabase"];
  user: User;
  bakery: Bakery;
}> {
  const { supabase, user, bakery } = await getCurrentSession();
  if (!user) redirect("/login");
  if (!bakery) redirect("/onboarding");
  return { supabase, user, bakery };
}
