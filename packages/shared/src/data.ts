import type { Database } from "./database.types";
import type { Kitchen, Ingredient, Recipe, RecipeIngredientLine } from "./types";
import type { SupabaseClient } from "./supabase";
import {
  kitchenFromRow,
  kitchenToRow,
  ingredientFromRow,
  ingredientToRow,
  recipeFromRow,
  recipeIngredientLineFromRow,
  recipeIngredientLineToRow,
  recipeToRow,
} from "./mappers";

type DB = SupabaseClient<Database>;

export async function getKitchen(supabase: DB): Promise<Kitchen | null> {
  const { data, error } = await supabase
    .from("kitchens")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data ? kitchenFromRow(data) : null;
}

export async function createKitchen(
  supabase: DB,
  ownerId: string,
  input: { name: string; currency: string },
): Promise<Kitchen> {
  const { data, error } = await supabase
    .from("kitchens")
    .insert(
      kitchenToRow({
        ownerId,
        name: input.name,
        currency: input.currency,
        defaultOverheadPercent: 0,
        defaultLaborHourlyRate: 0,
      }),
    )
    .select("*")
    .single();

  if (error) throw error;
  return kitchenFromRow(data);
}

export async function updateKitchen(supabase: DB, kitchen: Kitchen): Promise<Kitchen> {
  const { data, error } = await supabase
    .from("kitchens")
    .update(kitchenToRow(kitchen))
    .eq("id", kitchen.id)
    .select("*")
    .single();

  if (error) throw error;
  return kitchenFromRow(data);
}

export async function listIngredients(supabase: DB, kitchenId: string): Promise<Ingredient[]> {
  const { data, error } = await supabase
    .from("ingredients")
    .select("*")
    .eq("kitchen_id", kitchenId)
    .order("name", { ascending: true });

  if (error) throw error;
  return data.map(ingredientFromRow);
}

export async function getIngredient(supabase: DB, id: string): Promise<Ingredient | null> {
  const { data, error } = await supabase.from("ingredients").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? ingredientFromRow(data) : null;
}

export async function saveIngredient(
  supabase: DB,
  ingredient: Omit<Ingredient, "id"> & { id?: string },
): Promise<Ingredient> {
  const { data, error } = await supabase
    .from("ingredients")
    .upsert(ingredientToRow(ingredient))
    .select("*")
    .single();

  if (error) throw error;
  return ingredientFromRow(data);
}

export async function deleteIngredient(supabase: DB, id: string): Promise<void> {
  const { error } = await supabase.from("ingredients").delete().eq("id", id);
  if (error) throw error;
}

export async function listRecipes(supabase: DB, kitchenId: string): Promise<Recipe[]> {
  const { data, error } = await supabase
    .from("recipes")
    .select("*")
    .eq("kitchen_id", kitchenId)
    .order("name", { ascending: true });

  if (error) throw error;
  return data.map(recipeFromRow);
}

export async function getRecipeWithLines(
  supabase: DB,
  id: string,
): Promise<{ recipe: Recipe; lines: RecipeIngredientLine[] } | null> {
  const { data: recipeRow, error: recipeError } = await supabase
    .from("recipes")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (recipeError) throw recipeError;
  if (!recipeRow) return null;

  const { data: lineRows, error: linesError } = await supabase
    .from("recipe_ingredients")
    .select("*")
    .eq("recipe_id", id);
  if (linesError) throw linesError;

  return {
    recipe: recipeFromRow(recipeRow),
    lines: lineRows.map(recipeIngredientLineFromRow),
  };
}

export async function listRecipesWithLines(
  supabase: DB,
  kitchenId: string,
): Promise<Array<{ recipe: Recipe; lines: RecipeIngredientLine[] }>> {
  const recipes = await listRecipes(supabase, kitchenId);
  if (recipes.length === 0) return [];

  const { data: lineRows, error } = await supabase
    .from("recipe_ingredients")
    .select("*")
    .in(
      "recipe_id",
      recipes.map((r) => r.id),
    );
  if (error) throw error;

  const lines = lineRows.map(recipeIngredientLineFromRow);
  return recipes.map((recipe) => ({
    recipe,
    lines: lines.filter((line) => line.recipeId === recipe.id),
  }));
}

export async function saveRecipe(
  supabase: DB,
  recipe: Omit<Recipe, "id"> & { id?: string },
): Promise<Recipe> {
  const row = recipeToRow(recipe);
  const query = recipe.id
    ? supabase.from("recipes").update(row).eq("id", recipe.id)
    : supabase.from("recipes").insert(row);

  const { data, error } = await query.select("*").single();
  if (error) throw error;
  return recipeFromRow(data);
}

export async function deleteRecipe(supabase: DB, id: string): Promise<void> {
  const { error } = await supabase.from("recipes").delete().eq("id", id);
  if (error) throw error;
}

export class TenantScopeError extends Error {}

/** Replaces all ingredient lines for a recipe with a new set. */
export async function replaceRecipeLines(
  supabase: DB,
  recipeId: string,
  lines: Array<Omit<RecipeIngredientLine, "id" | "recipeId">>,
): Promise<RecipeIngredientLine[]> {
  const { data: recipeRow, error: recipeError } = await supabase
    .from("recipes")
    .select("kitchen_id")
    .eq("id", recipeId)
    .single();
  if (recipeError) throw recipeError;

  const kitchenId = recipeRow.kitchen_id;

  if (lines.length > 0) {
    const ingredientIds = [...new Set(lines.map((l) => l.ingredientId))];
    const { data: ingredientRows, error: ingError } = await supabase
      .from("ingredients")
      .select("id, kitchen_id")
      .in("id", ingredientIds);
    if (ingError) throw ingError;

    if (!ingredientRows || ingredientRows.length !== ingredientIds.length) {
      throw new TenantScopeError("One or more ingredients are not in your kitchen.");
    }

    for (const row of ingredientRows) {
      if (row.kitchen_id !== kitchenId) {
        throw new TenantScopeError("Ingredients must belong to the same kitchen as the recipe.");
      }
    }
  }

  const { error: deleteError } = await supabase
    .from("recipe_ingredients")
    .delete()
    .eq("recipe_id", recipeId);
  if (deleteError) throw deleteError;

  if (lines.length === 0) return [];

  const { data, error: insertError } = await supabase
    .from("recipe_ingredients")
    .insert(lines.map((line) => recipeIngredientLineToRow({ ...line, recipeId })))
    .select("*");
  if (insertError) throw insertError;

  return data.map(recipeIngredientLineFromRow);
}
