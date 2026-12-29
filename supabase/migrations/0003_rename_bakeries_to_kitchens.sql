-- ---------------------------------------------------------------------------
-- Repoint tenant concept from "bakery" to "kitchen" (hotel/restaurant/chef
-- buyer, not pastry/bakery-specific). Renames table, columns, indexes, and
-- RLS policies in place -- no data loss, table was empty at time of writing.
-- ---------------------------------------------------------------------------

alter table public.bakeries rename to kitchens;
alter table public.ingredients rename column bakery_id to kitchen_id;
alter table public.recipes rename column bakery_id to kitchen_id;

alter index bakeries_owner_id_idx rename to kitchens_owner_id_idx;
alter index ingredients_bakery_id_idx rename to ingredients_kitchen_id_idx;
alter index recipes_bakery_id_idx rename to recipes_kitchen_id_idx;

drop policy if exists "Owners can manage their own bakeries" on public.kitchens;
drop policy if exists "Owners can manage ingredients in their bakeries" on public.ingredients;
drop policy if exists "Owners can manage recipes in their bakeries" on public.recipes;
drop policy if exists "Owners can manage recipe ingredients in their bakeries" on public.recipe_ingredients;

create policy "Owners can manage their own kitchens"
  on public.kitchens for all
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

create policy "Owners can manage ingredients in their kitchens"
  on public.ingredients for all
  using (kitchen_id in (select id from public.kitchens where owner_id = auth.uid()))
  with check (kitchen_id in (select id from public.kitchens where owner_id = auth.uid()));

create policy "Owners can manage recipes in their kitchens"
  on public.recipes for all
  using (kitchen_id in (select id from public.kitchens where owner_id = auth.uid()))
  with check (kitchen_id in (select id from public.kitchens where owner_id = auth.uid()));

create policy "Owners can manage recipe ingredients in their kitchens"
  on public.recipe_ingredients for all
  using (recipe_id in (
    select r.id from public.recipes r
    join public.kitchens k on k.id = r.kitchen_id
    where k.owner_id = auth.uid()
  ))
  with check (recipe_id in (
    select r.id from public.recipes r
    join public.kitchens k on k.id = r.kitchen_id
    where k.owner_id = auth.uid()
  ));
