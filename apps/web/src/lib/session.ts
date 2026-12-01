import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getKitchen, type Kitchen } from "@kitchen/shared";
import type { User } from "@supabase/supabase-js";

/**
 * Memoized per-request: layout.tsx and the page it wraps both call this,
 * but auth.getUser() and the kitchen lookup only hit the network once.
 */
export const getCurrentSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { supabase, user: null, kitchen: null };

  const kitchen = await getKitchen(supabase);
  return { supabase, user, kitchen };
});

export async function requireUser() {
  const { supabase, user } = await getCurrentSession();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function requireKitchen(): Promise<{
  supabase: Awaited<ReturnType<typeof getCurrentSession>>["supabase"];
  user: User;
  kitchen: Kitchen;
}> {
  const { supabase, user, kitchen } = await getCurrentSession();
  if (!user) redirect("/login");
  if (!kitchen) redirect("/onboarding");
  return { supabase, user, kitchen };
}
