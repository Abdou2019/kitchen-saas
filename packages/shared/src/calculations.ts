import type {
  Ingredient,
  Recipe,
  RecipeCostBreakdown,
  RecipeIngredientLine,
  Unit,
  UnitCategory,
} from "./types";

export class InvalidInputError extends Error {}
export class IncompatibleUnitError extends Error {}

const WEIGHT_TO_GRAMS: Record<"g" | "kg", number> = { g: 1, kg: 1000 };
/** Culinary rounding (tsp=5ml, tbsp=15ml, cup=240ml), not precise US legal customary values. */
const VOLUME_TO_ML: Record<"ml" | "l" | "tsp" | "tbsp" | "cup", number> = {
  ml: 1,
  l: 1000,
  tsp: 5,
  tbsp: 15,
  cup: 240,
};

export function unitCategory(unit: Unit): UnitCategory {
  if (unit === "g" || unit === "kg") return "weight";
  if (unit === "ml" || unit === "l" || unit === "tsp" || unit === "tbsp" || unit === "cup") return "volume";
  return "count";
}

/** Base unit each category is normalized to: grams, milliliters, or piece. */
export function baseUnitFor(category: UnitCategory): Unit {
  if (category === "weight") return "g";
  if (category === "volume") return "ml";
  return "piece";
}

export function toBaseUnit(quantity: number, unit: Unit): number {
  const category = unitCategory(unit);
  if (category === "weight") return quantity * WEIGHT_TO_GRAMS[unit as "g" | "kg"];
  if (category === "volume") return quantity * VOLUME_TO_ML[unit as "ml" | "l" | "tsp" | "tbsp" | "cup"];
  return quantity;
}

/** Cost per base unit (per gram / per ml / per piece), inflated for waste. */
export function ingredientCostPerBaseUnit(ingredient: Ingredient): number {
  if (ingredient.packageSize <= 0) {
    throw new InvalidInputError("packageSize must be greater than 0");
  }
  if (ingredient.packageCost < 0) {
    throw new InvalidInputError("packageCost cannot be negative");
  }
  if (ingredient.wastePercent < 0 || ingredient.wastePercent >= 100) {
    throw new InvalidInputError("wastePercent must be between 0 and 100 (exclusive of 100)");
  }

  const baseQuantity = toBaseUnit(ingredient.packageSize, ingredient.purchaseUnit);
  const usableFraction = 1 - ingredient.wastePercent / 100;
  return ingredient.packageCost / baseQuantity / usableFraction;
}

/** Cost per base unit with waste % set to zero (for waste visibility). */
export function ingredientCostPerBaseUnitAtZeroWaste(ingredient: Ingredient): number {
  if (ingredient.packageSize <= 0) {
    throw new InvalidInputError("packageSize must be greater than 0");
  }
  if (ingredient.packageCost < 0) {
    throw new InvalidInputError("packageCost cannot be negative");
  }
  const baseQuantity = toBaseUnit(ingredient.packageSize, ingredient.purchaseUnit);
  return ingredient.packageCost / baseQuantity;
}

export function recipeLineCostAtZeroWaste(line: RecipeIngredientLine, ingredient: Ingredient): number {
  if (unitCategory(line.unit) !== unitCategory(ingredient.purchaseUnit)) {
    throw new IncompatibleUnitError(
      `Line unit "${line.unit}" is not compatible with ingredient "${ingredient.name}" purchased in "${ingredient.purchaseUnit}"`,
    );
  }
  const quantityInBase = toBaseUnit(line.quantity, line.unit);
  return quantityInBase * ingredientCostPerBaseUnitAtZeroWaste(ingredient);
}

export function recipeIngredientsUsableCost(
  lines: RecipeIngredientLine[],
  ingredientsById: Record<string, Ingredient>,
): number {
  return lines.reduce((sum, line) => {
    const ingredient = ingredientsById[line.ingredientId];
    if (!ingredient) {
      throw new InvalidInputError(`No ingredient found for line ${line.id}`);
    }
    return sum + recipeLineCostAtZeroWaste(line, ingredient);
  }, 0);
}

export function recipeWasteCost(lines: RecipeIngredientLine[], ingredientsById: Record<string, Ingredient>): number {
  const withWaste = recipeIngredientsCost(lines, ingredientsById);
  const usable = recipeIngredientsUsableCost(lines, ingredientsById);
  return withWaste - usable;
}

export function recipeLineCost(line: RecipeIngredientLine, ingredient: Ingredient): number {
  if (unitCategory(line.unit) !== unitCategory(ingredient.purchaseUnit)) {
    throw new IncompatibleUnitError(
      `Line unit "${line.unit}" is not compatible with ingredient "${ingredient.name}" purchased in "${ingredient.purchaseUnit}"`,
    );
  }
  const quantityInBase = toBaseUnit(line.quantity, line.unit);
  return quantityInBase * ingredientCostPerBaseUnit(ingredient);
}

export function recipeIngredientsCost(
  lines: RecipeIngredientLine[],
  ingredientsById: Record<string, Ingredient>,
): number {
  return lines.reduce((sum, line) => {
    const ingredient = ingredientsById[line.ingredientId];
    if (!ingredient) {
      throw new InvalidInputError(`No ingredient found for line ${line.id}`);
    }
    return sum + recipeLineCost(line, ingredient);
  }, 0);
}

export function laborCost(recipe: Pick<Recipe, "laborMinutes" | "laborHourlyRate">): number {
  return (recipe.laborMinutes / 60) * recipe.laborHourlyRate;
}

/** Margin-based suggested price: price such that (price - cost) / price === margin. */
export function suggestedPriceForMargin(cost: number, marginPercent: number): number {
  if (marginPercent < 0 || marginPercent >= 100) {
    throw new InvalidInputError("marginPercent must be between 0 and 100 (exclusive of 100)");
  }
  return cost / (1 - marginPercent / 100);
}

export function marginPercentAtPrice(cost: number, price: number): number {
  if (price <= 0) throw new InvalidInputError("price must be greater than 0");
  return ((price - cost) / price) * 100;
}

export function markupPercentAtPrice(cost: number, price: number): number {
  if (cost <= 0) throw new InvalidInputError("cost must be greater than 0");
  return ((price - cost) / cost) * 100;
}

export function recipeCostBreakdown(
  recipe: Recipe,
  lines: RecipeIngredientLine[],
  ingredientsById: Record<string, Ingredient>,
): RecipeCostBreakdown {
  if (recipe.yieldQuantity <= 0) {
    throw new InvalidInputError("yieldQuantity must be greater than 0");
  }
  if (recipe.overheadPercent < 0) {
    throw new InvalidInputError("overheadPercent cannot be negative");
  }

  const ingredientsUsableCost = recipeIngredientsUsableCost(lines, ingredientsById);
  const wasteCost = recipeWasteCost(lines, ingredientsById);
  const ingredientsCost = ingredientsUsableCost + wasteCost;
  const labor = laborCost(recipe);
  const packaging = recipe.packagingCost;
  const subtotal = ingredientsCost + labor + packaging;
  const overheadCost = subtotal * (recipe.overheadPercent / 100);
  const totalCost = subtotal + overheadCost;
  const costPerPortion = totalCost / recipe.yieldQuantity;
  const suggestedPrice = suggestedPriceForMargin(costPerPortion, recipe.targetMarginPercent);
  const wasteHigh = ingredientsCost > 0 && wasteCost / ingredientsCost > 0.1;

  return {
    ingredientsUsableCost,
    wasteCost,
    ingredientsCost,
    laborCost: labor,
    packagingCost: packaging,
    overheadCost,
    totalCost,
    costPerPortion,
    suggestedPrice,
    wasteHigh,
  };
}

/**
 * Scale a recipe to a new yield. Ingredient quantities, packaging cost, and
 * labor time scale linearly with the batch size; percentage fields
 * (overhead, target margin) are left unchanged.
 */
export function scaleRecipe(
  recipe: Recipe,
  lines: RecipeIngredientLine[],
  newYieldQuantity: number,
): { recipe: Recipe; lines: RecipeIngredientLine[] } {
  if (recipe.yieldQuantity <= 0) {
    throw new InvalidInputError("recipe.yieldQuantity must be greater than 0");
  }
  if (newYieldQuantity <= 0) {
    throw new InvalidInputError("newYieldQuantity must be greater than 0");
  }

  const factor = newYieldQuantity / recipe.yieldQuantity;

  return {
    recipe: {
      ...recipe,
      yieldQuantity: newYieldQuantity,
      packagingCost: recipe.packagingCost * factor,
      laborMinutes: recipe.laborMinutes * factor,
    },
    lines: lines.map((line) => ({ ...line, quantity: line.quantity * factor })),
  };
}
