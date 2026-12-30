/** Turn network / Supabase client errors into something actionable in the UI. */
export function formatSupabaseError(err: unknown): string {
  if (err instanceof TypeError && /fetch/i.test(err.message)) {
    return "Cannot reach Supabase (network error). Check that your project is not paused in the dashboard, restart `npm run dev`, and try a private/incognito window without ad blockers.";
  }

  if (err && typeof err === "object") {
    const e = err as { message?: unknown; details?: unknown; hint?: unknown; code?: unknown };
    const parts = [e.message, e.details, e.hint]
      .filter((p): p is string => typeof p === "string" && p.trim().length > 0)
      .map((p) => p.trim());
    if (parts.length > 0) {
      const code = typeof e.code === "string" && e.code ? ` [${e.code}]` : "";
      return `${parts.join(" — ")}${code}`;
    }
  }

  if (typeof err === "string" && err.trim()) return err.trim();
  return "Something went wrong.";
}