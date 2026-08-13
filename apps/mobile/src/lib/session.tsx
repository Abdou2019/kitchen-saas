import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import type { Bakery } from "@kitchen/shared";
import { getBakery } from "@kitchen/shared";
import { supabase } from "@/lib/supabase";

interface SessionState {
  loading: boolean;
  user: User | null;
  bakery: Bakery | null;
  refreshBakery: () => Promise<void>;
}

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [bakery, setBakery] = useState<Bakery | null>(null);

  async function loadBakery() {
    const bakeryRow = await getBakery(supabase);
    setBakery(bakeryRow);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!newSession) setBakery(null);
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user) {
      loadBakery();
    }
  }, [session?.user?.id]);

  return (
    <SessionContext.Provider
      value={{ loading, user: session?.user ?? null, bakery, refreshBakery: loadBakery }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used within a SessionProvider");
  return ctx;
}
