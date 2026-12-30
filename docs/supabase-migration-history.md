# Supabase migration history vs repo (`0001`–`0005`)

Your **live Kitchen database** already has the effects of all five files under `supabase/migrations/`. **Do not paste and re-run `0001`–`0005` in the SQL Editor** — later steps will fail, and re-applying `0001` alone can recreate a stray `bakeries` table.

## What’s on the database (read-only audit)

| Repo file | Schema effect on live DB | Row in `supabase_migrations.schema_migrations` |
|-----------|---------------------------|-----------------------------------------------|
| `0001_init` | Present (tables, RLS, triggers) under current **kitchen** names | Not recorded under `0001` |
| `0002_add_volume_units` | `cup`, `tbsp`, `tsp` allowed on units | Not recorded under `0002` |
| `0003_rename_bakeries_to_kitchens` | Applied | Yes |
| `0004_rename_bakery_fk_constraints` | Applied | Yes |
| `0005_recipe_ingredient_tenant_guard` | Function, trigger, indexes | Yes (e.g. `20261229145426`) |

Objects like **`enforce_recipe_ingredient_same_kitchen`** / trigger **`recipe_ingredients_same_kitchen`** come from `0005` — that is security plumbing, not a “kitchen” table. Data lives in **`kitchens`**, **`ingredients`**, **`recipes`**, **`recipe_ingredients`** (Table Editor → `public`).

## Day-to-day development

- **App works** → no migration action needed.
- **New schema change** → add **`0006_*.sql`** only, apply that file once, never edit shipped migrations.

## If you use Supabase CLI (`supabase db push`)

The CLI compares **filenames** in `supabase/migrations/` to `schema_migrations`. Live history may use **timestamp** versions from dashboard/MCP applies, so the CLI can think the repo is out of sync even when the schema is correct.

**Repair history only** (does not re-run SQL). From the repo root, after linking the project:

```bash
supabase link --project-ref gfdvwyeqqzwyhweklegv
supabase migration repair --status reverted 20260813155244 20260813155322 20261229145426
supabase migration repair --status applied 0001 0002 0003 0004 0005
supabase migration list
```

Use the exact timestamp IDs from **your** project’s `schema_migrations` if they differ. To inspect:

```sql
select version, name from supabase_migrations.schema_migrations order by version;
```

After repair, `db push` should only apply **new** migrations (e.g. `0006_*`).

## Project ref in env

`NEXT_PUBLIC_SUPABASE_URL` host should match this project (`gfdvwyeqqzwyhweklegv` in the example above). If the dashboard shows a different ref, you’re looking at the wrong project.