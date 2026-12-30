/** Turn network / Supabase client errors into something actionable in the UI. */
export function formatSupabaseError(err: unknown): string {
  if (err instanceof TypeError && /fetch/i.test(err.message)) {
    return "Cannot reach Supabase (network error). Check that your project is not paused in the dashboard, restart `npm run dev`, and try a private/incognito window without ad blockers.";
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong.";
}