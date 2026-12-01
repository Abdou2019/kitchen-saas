import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import type { Kitchen } from "@kitchen/shared";
import { getKitchen } from "@kitchen/shared";
import { supabase } from "@/lib/supabase";

interface SessionState {
  loading: boolean;
  user: User | null;
  kitchen: Kitchen | null;
  refreshKitchen: () => Promise<void>;
}

const SessionContext = createContext<SessionState | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [kitchen, setKitchen] = useState<Kitchen | null>(null);

  async function loadKitchen() {
    const kitchenRow = await getKitchen(supabase);
    setKitchen(kitchenRow);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      if (!newSession) setKitchen(null);
    });

    return () => subscription.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session?.user) {
      loadKitchen();
    }
  }, [session?.user?.id]);

  return (
    <SessionContext.Provider
      value={{ loading, user: session?.user ?? null, kitchen, refreshKitchen: loadKitchen }}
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
