import type { Database } from "./database.types";
import type { Kitchen, Ingredient, Recipe, RecipeIngredientLine, Unit } from "./types";

type KitchenRow = Database["public"]["Tables"]["kitchens"]["Row"];
type IngredientRow = Database["public"]["Tables"]["ingredients"]["Row"];
type RecipeRow = Database["public"]["Tables"]["recipes"]["Row"];
type RecipeIngredientRow = Database["public"]["Tables"]["recipe_ingredients"]["Row"];

export function kitchenFromRow(row: KitchenRow): Kitchen {
  return {
    id: row.id,
    ownerId: row.owner_id,
    name: row.name,
    currency: row.currency,
    defaultOverheadPercent: row.default_overhead_percent,
    defaultLaborHourlyRate: row.default_labor_hourly_rate,
  };
}

export function kitchenToRow(
  kitchen: Omit<Kitchen, "id"> & { id?: string },
): Database["public"]["Tables"]["kitchens"]["Insert"] {
  return {
    id: kitchen.id,
    owner_id: kitchen.ownerId,
    name: kitchen.name,
    currency: kitchen.currency,
    default_overhead_percent: kitchen.defaultOverheadPercent,
    default_labor_hourly_rate: kitchen.defaultLaborHourlyRate,
  };
}

export function ingredientFromRow(row: IngredientRow): Ingredient {
  return {
    id: row.id,
    kitchenId: row.kitchen_id,
    name: row.name,
    purchaseUnit: row.purchase_unit as Unit,
    packageSize: row.package_size,
    packageCost: row.package_cost,
    wastePercent: row.waste_percent,
    supplier: row.supplier ?? undefined,
    notes: row.notes ?? undefined,
  };
}

export function ingredientToRow(
  ingredient: Omit<Ingredient, "id"> & { id?: string },
): Database["public"]["Tables"]["ingredients"]["Insert"] {
  return {
    ...(ingredient.id ? { id: ingredient.id } : {}),
    kitchen_id: ingredient.kitchenId,
    name: ingredient.name,
    purchase_unit: ingredient.purchaseUnit,
    package_size: ingredient.packageSize,
    package_cost: ingredient.packageCost,
    waste_percent: ingredient.wastePercent,
    supplier: ingredient.supplier ?? null,
    notes: ingredient.notes ?? null,
  };
}

export function recipeFromRow(row: RecipeRow): Recipe {
  return {
    id: row.id,
    kitchenId: row.kitchen_id,
    name: row.name,
    category: row.category ?? undefined,
    yieldQuantity: row.yield_quantity,
    yieldUnit: row.yield_unit,
    laborMinutes: row.labor_minutes,
    laborHourlyRate: row.labor_hourly_rate,
    overheadPercent: row.overhead_percent,
    packagingCost: row.packaging_cost,
    targetMarginPercent: row.target_margin_percent,
    sellingPrice: row.selling_price ?? undefined,
    notes: row.notes ?? undefined,
  };
}

export function recipeToRow(
  recipe: Omit<Recipe, "id"> & { id?: string },
): Database["public"]["Tables"]["recipes"]["Insert"] {
  return {
    ...(recipe.id ? { id: recipe.id } : {}),
    kitchen_id: recipe.kitchenId,
    name: recipe.name,
    category: recipe.category ?? null,
    yield_quantity: recipe.yieldQuantity,
    yield_unit: recipe.yieldUnit,
    labor_minutes: recipe.laborMinutes,
    labor_hourly_rate: recipe.laborHourlyRate,
    overhead_percent: recipe.overheadPercent,
    packaging_cost: recipe.packagingCost,
    target_margin_percent: recipe.targetMarginPercent,
    selling_price: recipe.sellingPrice ?? null,
    notes: recipe.notes ?? null,
  };
}

export function recipeIngredientLineFromRow(row: RecipeIngredientRow): RecipeIngredientLine {
  return {
    id: row.id,
    recipeId: row.recipe_id,
    ingredientId: row.ingredient_id,
    quantity: row.quantity,
    unit: row.unit as Unit,
  };
}

export function recipeIngredientLineToRow(
  line: Omit<RecipeIngredientLine, "id"> & { id?: string },
): Database["public"]["Tables"]["recipe_ingredients"]["Insert"] {
  return {
    ...(line.id ? { id: line.id } : {}),
    recipe_id: line.recipeId,
    ingredient_id: line.ingredientId,
    quantity: line.quantity,
    unit: line.unit,
  };
}
