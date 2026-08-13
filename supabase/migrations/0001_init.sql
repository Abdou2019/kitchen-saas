-- Kitchen costing app: schema + row-level security
-- Run this once in your Supabase project's SQL editor (or via `supabase db push`).

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- bakeries: one row per tenant business. A user can own multiple bakeries.
-- ---------------------------------------------------------------------------
create table if not exists public.bakeries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  currency text not null default 'USD',
  default_overhead_percent numeric not null default 0 check (default_overhead_percent >= 0),
  default_labor_hourly_rate numeric not null default 0 check (default_labor_hourly_rate >= 0),
  created_at timestamptz not null default now()
);

create index if not exists bakeries_owner_id_idx on public.bakeries (owner_id);

-- ---------------------------------------------------------------------------
-- ingredients
-- ---------------------------------------------------------------------------
create table if not exists public.ingredients (
  id uuid primary key default gen_random_uuid(),
  bakery_id uuid not null references public.bakeries (id) on delete cascade,
  name text not null,
  purchase_unit text not null check (purchase_unit in ('g', 'kg', 'ml', 'l', 'piece')),
  package_size numeric not null check (package_size > 0),
  package_cost numeric not null check (package_cost >= 0),
  waste_percent numeric not null default 0 check (waste_percent >= 0 and waste_percent < 100),
  supplier text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists ingredients_bakery_id_idx on public.ingredients (bakery_id);

-- ---------------------------------------------------------------------------
-- recipes
-- ---------------------------------------------------------------------------
create table if not exists public.recipes (
  id uuid primary key default gen_random_uuid(),
  bakery_id uuid not null references public.bakeries (id) on delete cascade,
  name text not null,
  category text,
  yield_quantity numeric not null check (yield_quantity > 0),
  yield_unit text not null default 'portions',
  labor_minutes numeric not null default 0 check (labor_minutes >= 0),
  labor_hourly_rate numeric not null default 0 check (labor_hourly_rate >= 0),
  overhead_percent numeric not null default 0 check (overhead_percent >= 0),
  packaging_cost numeric not null default 0 check (packaging_cost >= 0),
  target_margin_percent numeric not null default 30 check (target_margin_percent >= 0 and target_margin_percent < 100),
  selling_price numeric check (selling_price is null or selling_price >= 0),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists recipes_bakery_id_idx on public.recipes (bakery_id);

-- ---------------------------------------------------------------------------
-- recipe_ingredients: line items joining a recipe to an ingredient
-- ---------------------------------------------------------------------------
create table if not exists public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes (id) on delete cascade,
  ingredient_id uuid not null references public.ingredients (id) on delete restrict,
  quantity numeric not null check (quantity > 0),
  unit text not null check (unit in ('g', 'kg', 'ml', 'l', 'piece'))
);

create index if not exists recipe_ingredients_recipe_id_idx on public.recipe_ingredients (recipe_id);
create index if not exists recipe_ingredients_ingredient_id_idx on public.recipe_ingredients (ingredient_id);

-- ---------------------------------------------------------------------------
-- updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists ingredients_set_updated_at on public.ingredients;
create trigger ingredients_set_updated_at
  before update on public.ingredients
  for each row execute function public.set_updated_at();

drop trigger if exists recipes_set_updated_at on public.recipes;
create trigger recipes_set_updated_at
  before update on public.recipes
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security: every row is scoped to a bakery owned by auth.uid()
-- ---------------------------------------------------------------------------
alter table public.bakeries enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;

create policy "Owners can manage their own bakeries"
  on public.bakeries for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Owners can manage ingredients in their bakeries"
  on public.ingredients for all
  using (bakery_id in (select id from public.bakeries where owner_id = auth.uid()))
  with check (bakery_id in (select id from public.bakeries where owner_id = auth.uid()));

create policy "Owners can manage recipes in their bakeries"
  on public.recipes for all
  using (bakery_id in (select id from public.bakeries where owner_id = auth.uid()))
  with check (bakery_id in (select id from public.bakeries where owner_id = auth.uid()));

create policy "Owners can manage recipe ingredients in their bakeries"
  on public.recipe_ingredients for all
  using (recipe_id in (
    select r.id from public.recipes r
    join public.bakeries b on b.id = r.bakery_id
    where b.owner_id = auth.uid()
  ))
  with check (recipe_id in (
    select r.id from public.recipes r
    join public.bakeries b on b.id = r.bakery_id
    where b.owner_id = auth.uid()
  ));
