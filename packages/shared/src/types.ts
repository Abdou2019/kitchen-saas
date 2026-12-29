export type Unit = "g" | "kg" | "ml" | "l" | "piece" | "cup" | "tbsp" | "tsp";

export type UnitCategory = "weight" | "volume" | "count";

export interface Kitchen {
  id: string;
  ownerId: string;
  name: string;
  currency: string;
  defaultOverheadPercent: number;
  defaultLaborHourlyRate: number;
}

export interface Ingredient {
  id: string;
  kitchenId: string;
  name: string;
  purchaseUnit: Unit;
  /** Size of one purchased package, in purchaseUnit. */
  packageSize: number;
  /** Cost of one purchased package, in the kitchen's currency. */
  packageCost: number;
  /** Percentage of the package lost to trim/spoilage/waste (0-100). */
  wastePercent: number;
  supplier?: string;
  notes?: string;
}

export interface Recipe {
  id: string;
  kitchenId: string;
  name: string;
  category?: string;
  /** How many units this recipe produces, e.g. 12 cookies, 1 cake. */
  yieldQuantity: number;
  yieldUnit: string;
  laborMinutes: number;
  laborHourlyRate: number;
  /** Overhead applied on top of ingredients+labor+packaging (0-100). */
  overheadPercent: number;
  packagingCost: number;
  /** Desired profit margin as % of price (0-100), used to suggest a price. */
  targetMarginPercent: number;
  /** What you actually charge today, if set. Compared against the suggested price. */
  sellingPrice?: number;
  notes?: string;
}

export interface RecipeIngredientLine {
  id: string;
  recipeId: string;
  ingredientId: string;
  quantity: number;
  unit: Unit;
}

export interface RecipeCostBreakdown {
  /** Ingredient cost assuming 0% waste on every line. */
  ingredientsUsableCost: number;
  /** Extra ingredient cost from trim / spoilage / waste % on packages. */
  wasteCost: number;
  /** Usable + waste — same total as before waste was split out. */
  ingredientsCost: number;
  laborCost: number;
  packagingCost: number;
  overheadCost: number;
  totalCost: number;
  costPerPortion: number;
  suggestedPrice: number;
  /** True when wasteCost is more than 10% of ingredientsCost (Etsy calculator rule). */
  wasteHigh: boolean;
}
