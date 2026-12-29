# Security

Kitchen is a **multi-tenant** product: hotel and restaurant operators must never see another kitchen’s recipes or costs. Security is enforced in the database, not only in the UI.

## Principles

1. **RLS is the boundary** — Every table is tenant-scoped. Client-side `kitchen_id` filters are for convenience; RLS is authoritative.
2. **Anon key only in apps** — Web and mobile ship `NEXT_PUBLIC_SUPABASE_ANON_KEY` / `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Never embed `service_role` in client bundles or Docker images for the web app.
3. **Session cookies** — Supabase SSR refreshes sessions in `apps/web/src/proxy.ts` (Next.js edge proxy). Server Components use `createClient()` from `@/lib/supabase/server`.
4. **Defense in depth** — Recipe lines: RLS + trigger `enforce_recipe_ingredient_same_kitchen` + `replaceRecipeLines()` validation.

## Web hardening

- **Route protection** — Edge proxy redirects unauthenticated users away from `/dashboard`, `/recipes`, `/ingredients`, `/settings`, `/onboarding`.
- **HTTP headers** — `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (see `apps/web/next.config.ts`).
- **Env validation** — `getSupabasePublicEnv()` fails fast if Supabase URL/key are missing (avoids silent misconfiguration in production).

## Operating securely

| Task | Action |
|------|--------|
| New schema / policy | Follow `workflows/supabase-migration.md`; run advisors after apply |
| Production Supabase | Separate project from dev; enable MFA on dashboard accounts |
| Secrets | `.env.local` / `.env` gitignored; use host env vars in Vercel/Docker |
| Dependency updates | `npm audit` on release cadence |

## Reporting issues

For self-hosted deployments, apply security migrations promptly. For hosted Kitchen, contact the operator email listed on the privacy page once support contact is configured.

## Related

- Migrations: `supabase/migrations/`
- Architecture: [ARCHITECTURE.md](./ARCHITECTURE.md)