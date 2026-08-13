import type { Database } from "./database.types";
import type { Bakery, Ingredient, Recipe, RecipeIngredientLine } from "./types";
import type { SupabaseClient } from "./supabase";
import {
  bakeryFromRow,
  bakeryToRow,
  ingredientFromRow,
  ingredientToRow,
  recipeFromRow,
  recipeIngredientLineFromRow,
  recipeIngredientLineToRow,
  recipeToRow,
} from "./mappers";

type DB = SupabaseClient<Database>;

export async function getBakery(supabase: DB): Promise<Bakery | null> {
  const { data, error } = await supabase
    .from("bakeries")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return data ? bakeryFromRow(data) : null;
}

export async function createBakery(
  supabase: DB,
  ownerId: string,
  input: { name: string; currency: string },
): Promise<Bakery> {
  const { data, error } = await supabase
    .from("bakeries")
    .insert(
      bakeryToRow({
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
  return bakeryFromRow(data);
}

export async function updateBakery(supabase: DB, bakery: Bakery): Promise<Bakery> {
  const { data, error } = await supabase
    .from("bakeries")
    .update(bakeryToRow(bakery))
    .eq("id", bakery.id)
    .select("*")
    .single();

  if (error) throw error;
  return bakeryFromRow(data);
}

export async function listIngredients(supabase: DB, bakeryId: string): Promise<Ingredient[]> {
  const { data, error } = await supabase
    .from("ingredients")
    .select("*")
    .eq("bakery_id", bakeryId)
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

export async function listRecipes(supabase: DB, bakeryId: string): Promise<Recipe[]> {
  const { data, error } = await supabase
    .from("recipes")
    .select("*")
    .eq("bakery_id", bakeryId)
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
  bakeryId: string,
): Promise<Array<{ recipe: Recipe; lines: RecipeIngredientLine[] }>> {
  const recipes = await listRecipes(supabase, bakeryId);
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
  const { data, error } = await supabase
    .from("recipes")
    .upsert(recipeToRow(recipe))
    .select("*")
    .single();

  if (error) throw error;
  return recipeFromRow(data);
}

export async function deleteRecipe(supabase: DB, id: string): Promise<void> {
  const { error } = await supabase.from("recipes").delete().eq("id", id);
  if (error) throw error;
}

/** Replaces all ingredient lines for a recipe with a new set. */
export async function replaceRecipeLines(
  supabase: DB,
  recipeId: string,
  lines: Array<Omit<RecipeIngredientLine, "id" | "recipeId">>,
): Promise<RecipeIngredientLine[]> {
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
