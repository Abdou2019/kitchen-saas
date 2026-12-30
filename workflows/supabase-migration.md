# Workflow: Add a Supabase migration

Use this whenever a change touches the database schema (new table, new column, changed
constraint, new/changed RLS policy).

1. Run `list_tables` (Supabase MCP) to see current schema before writing anything —
   don't guess at column names or types.
2. Write a new file in `supabase/migrations/`, numbered after the last one
   (`000N_description.sql`). Never edit a migration that's already been applied.
3. Every new table gets:
   - a `kitchen_id` (or equivalent tenant) foreign key,
   - row-level security enabled,
   - policies scoping all reads/writes to the caller's own kitchen.
4. Update `packages/shared/src/types.ts` and `database.types.ts` to match the new schema.
5. Apply the migration with the Supabase MCP `apply_migration` tool (or SQL Editor once on a new file only — never re-run `0001`–`0005` on the live Kitchen DB; see `docs/supabase-migration-history.md`).
6. Run `get_advisors` and resolve anything it flags before moving on.
7. Run `npm run test -w packages/shared` — fix any type or test breakage the schema
   change caused.
8. Manually verify in the browser preview (`apps/web`, port 3000) that the affected
   screen still works end to end.

If any step would weaken an existing RLS policy or expose one tenant's data to
another, stop and flag it explicitly instead of applying the migration.
