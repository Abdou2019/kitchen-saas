-- ---------------------------------------------------------------------------
-- Widen unit CHECK constraints to allow cup/tbsp/tsp volume units
-- ---------------------------------------------------------------------------

alter table public.ingredients
  drop constraint if exists ingredients_purchase_unit_check;

alter table public.ingredients
  add constraint ingredients_purchase_unit_check
  check (purchase_unit in ('g', 'kg', 'ml', 'l', 'piece', 'cup', 'tbsp', 'tsp'));

alter table public.recipe_ingredients
  drop constraint if exists recipe_ingredients_unit_check;

alter table public.recipe_ingredients
  add constraint recipe_ingredients_unit_check
  check (unit in ('g', 'kg', 'ml', 'l', 'piece', 'cup', 'tbsp', 'tsp'));
