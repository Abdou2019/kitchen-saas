-- Prevent cross-tenant recipe lines: ingredient must belong to the recipe's kitchen.
-- Defense in depth alongside RLS (stops UUID-guessing across kitchens).

create or replace function public.enforce_recipe_ingredient_same_kitchen()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recipe_kitchen uuid;
  ingredient_kitchen uuid;
begin
  select r.kitchen_id into recipe_kitchen
  from public.recipes r
  where r.id = new.recipe_id;

  select i.kitchen_id into ingredient_kitchen
  from public.ingredients i
  where i.id = new.ingredient_id;

  if recipe_kitchen is null then
    raise exception 'recipe not found';
  end if;

  if ingredient_kitchen is null then
    raise exception 'ingredient not found';
  end if;

  if recipe_kitchen <> ingredient_kitchen then
    raise exception 'ingredient must belong to the same kitchen as the recipe';
  end if;

  return new;
end;
$$;

drop trigger if exists recipe_ingredients_same_kitchen on public.recipe_ingredients;
create trigger recipe_ingredients_same_kitchen
  before insert or update on public.recipe_ingredients
  for each row execute function public.enforce_recipe_ingredient_same_kitchen();

-- Query patterns: list by kitchen + sort by name (dashboard, mobile sync).
create index if not exists ingredients_kitchen_id_name_idx
  on public.ingredients (kitchen_id, name);

create index if not exists recipes_kitchen_id_name_idx
  on public.recipes (kitchen_id, name);