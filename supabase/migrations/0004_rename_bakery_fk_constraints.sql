-- ---------------------------------------------------------------------------
-- Cosmetic follow-up to 0003: renaming a column doesn't rename its foreign
-- key constraint, so these were left as *_bakery_id_fkey. Rename for
-- consistency now that "bakery" is gone from the schema everywhere else.
-- ---------------------------------------------------------------------------

alter table public.ingredients rename constraint ingredients_bakery_id_fkey to ingredients_kitchen_id_fkey;
alter table public.recipes rename constraint recipes_bakery_id_fkey to recipes_kitchen_id_fkey;
