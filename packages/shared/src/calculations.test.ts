import { describe, expect, it } from "vitest";
import type { Ingredient, Recipe, RecipeIngredientLine } from "./types";
import {
  IncompatibleUnitError,
  InvalidInputError,
  ingredientCostPerBaseUnit,
  laborCost,
  marginPercentAtPrice,
  markupPercentAtPrice,
  recipeCostBreakdown,
  recipeIngredientsCost,
  recipeLineCost,
  scaleRecipe,
  suggestedPriceForMargin,
  toBaseUnit,
  unitCategory,
} from "./calculations";

const flour: Ingredient = {
  id: "ing-flour",
  kitchenId: "kitchen-1",
  name: "Flour",
  purchaseUnit: "kg",
  packageSize: 1,
  packageCost: 2, // $2/kg -> $0.002/g
  wastePercent: 0,
};

const butter: Ingredient = {
  id: "ing-butter",
  kitchenId: "kitchen-1",
  name: "Butter",
  purchaseUnit: "g",
  packageSize: 500,
  packageCost: 5, // $0.01/g before waste
  wastePercent: 20, // 20% trim waste
};

const eggs: Ingredient = {
  id: "ing-eggs",
  kitchenId: "kitchen-1",
  name: "Eggs",
  purchaseUnit: "piece",
  packageSize: 12,
  packageCost: 3, // $0.25/egg
  wastePercent: 0,
};

describe("unitCategory / toBaseUnit", () => {
  it("categorizes weight, volume, and count units", () => {
    expect(unitCategory("g")).toBe("weight");
    expect(unitCategory("kg")).toBe("weight");
    expect(unitCategory("ml")).toBe("volume");
    expect(unitCategory("l")).toBe("volume");
    expect(unitCategory("cup")).toBe("volume");
    expect(unitCategory("tbsp")).toBe("volume");
    expect(unitCategory("tsp")).toBe("volume");
    expect(unitCategory("piece")).toBe("count");
  });

  it("converts kg/l to base grams/ml, leaves g/ml/piece unchanged", () => {
    expect(toBaseUnit(2, "kg")).toBe(2000);
    expect(toBaseUnit(1.5, "l")).toBe(1500);
    expect(toBaseUnit(250, "g")).toBe(250);
    expect(toBaseUnit(3, "piece")).toBe(3);
  });

  it("converts cup/tbsp/tsp to base ml", () => {
    expect(toBaseUnit(1, "cup")).toBe(240);
    expect(toBaseUnit(2, "tbsp")).toBe(30);
    expect(toBaseUnit(3, "tsp")).toBe(15);
  });
});

describe("ingredientCostPerBaseUnit", () => {
  it("computes cost per gram from a kg package with no waste", () => {
    expect(ingredientCostPerBaseUnit(flour)).toBeCloseTo(0.002, 6);
  });

  it("inflates cost for waste percentage", () => {
    // $5 / 500g = $0.01/g before waste; /0.8 usable = $0.0125/g
    expect(ingredientCostPerBaseUnit(butter)).toBeCloseTo(0.0125, 6);
  });

  it("computes cost per piece", () => {
    expect(ingredientCostPerBaseUnit(eggs)).toBeCloseTo(0.25, 6);
  });

  it("rejects 100% waste (division by zero)", () => {
    const allWaste: Ingredient = { ...butter, wastePercent: 100 };
    expect(() => ingredientCostPerBaseUnit(allWaste)).toThrow(InvalidInputError);
  });

  it("rejects a non-positive package size", () => {
    const bad: Ingredient = { ...flour, packageSize: 0 };
    expect(() => ingredientCostPerBaseUnit(bad)).toThrow(InvalidInputError);
  });
});

describe("recipeLineCost", () => {
  it("costs a line using the ingredient's per-base-unit cost", () => {
    const line: RecipeIngredientLine = {
      id: "line-1",
      recipeId: "recipe-1",
      ingredientId: flour.id,
      quantity: 500,
      unit: "g",
    };
    expect(recipeLineCost(line, flour)).toBeCloseTo(1, 6); // 500g * $0.002/g
  });

  it("throws when the line unit's category doesn't match the ingredient's", () => {
    const line: RecipeIngredientLine = {
      id: "line-2",
      recipeId: "recipe-1",
      ingredientId: flour.id,
      quantity: 1,
      unit: "ml", // flour is purchased by weight, not volume
    };
    expect(() => recipeLineCost(line, flour)).toThrow(IncompatibleUnitError);
  });
});

describe("recipeIngredientsCost", () => {
  it("sums multiple ingredient lines", () => {
    const lines: RecipeIngredientLine[] = [
      { id: "l1", recipeId: "r1", ingredientId: flour.id, quantity: 500, unit: "g" },
      { id: "l2", recipeId: "r1", ingredientId: butter.id, quantity: 250, unit: "g" },
      { id: "l3", recipeId: "r1", ingredientId: eggs.id, quantity: 4, unit: "piece" },
    ];
    const byId = { [flour.id]: flour, [butter.id]: butter, [eggs.id]: eggs };
    // 1.00 (flour) + 3.125 (butter) + 1.00 (eggs) = 5.125
    expect(recipeIngredientsCost(lines, byId)).toBeCloseTo(5.125, 6);
  });
});

describe("laborCost / margin / markup", () => {
  it("computes labor cost from minutes and hourly rate", () => {
    expect(laborCost({ laborMinutes: 30, laborHourlyRate: 20 })).toBeCloseTo(10, 6);
  });

  it("computes a suggested price for a target margin", () => {
    // cost $5, 20% margin -> price = 5 / 0.8 = 6.25
    expect(suggestedPriceForMargin(5, 20)).toBeCloseTo(6.25, 6);
  });

  it("rejects a 100%+ margin", () => {
    expect(() => suggestedPriceForMargin(5, 100)).toThrow(InvalidInputError);
  });

  it("computes margin and markup at a given price", () => {
    expect(marginPercentAtPrice(5, 6.25)).toBeCloseTo(20, 6);
    expect(markupPercentAtPrice(5, 6.25)).toBeCloseTo(25, 6);
  });
});

describe("recipeCostBreakdown", () => {
  const recipe: Recipe = {
    id: "recipe-1",
    kitchenId: "kitchen-1",
    name: "Butter Cookies",
    yieldQuantity: 24,
    yieldUnit: "cookies",
    laborMinutes: 30,
    laborHourlyRate: 20,
    overheadPercent: 10,
    packagingCost: 2,
    targetMarginPercent: 30,
  };
  const lines: RecipeIngredientLine[] = [
    { id: "l1", recipeId: recipe.id, ingredientId: flour.id, quantity: 500, unit: "g" },
    { id: "l2", recipeId: recipe.id, ingredientId: butter.id, quantity: 250, unit: "g" },
    { id: "l3", recipeId: recipe.id, ingredientId: eggs.id, quantity: 2, unit: "piece" },
  ];
  const byId = { [flour.id]: flour, [butter.id]: butter, [eggs.id]: eggs };

  it("produces a full breakdown with overhead applied on top", () => {
    const breakdown = recipeCostBreakdown(recipe, lines, byId);
    // usable: 1.00 + 2.50 + 0.5 = 4.00; waste from butter: 0.625
    expect(breakdown.ingredientsUsableCost).toBeCloseTo(4, 6);
    expect(breakdown.wasteCost).toBeCloseTo(0.625, 6);
    expect(breakdown.ingredientsCost).toBeCloseTo(4.625, 6);
    expect(breakdown.wasteHigh).toBe(true);
    expect(breakdown.laborCost).toBeCloseTo(10, 6);
    expect(breakdown.packagingCost).toBe(2);
    const subtotal = 4.625 + 10 + 2;
    expect(breakdown.overheadCost).toBeCloseTo(subtotal * 0.1, 6);
    expect(breakdown.totalCost).toBeCloseTo(subtotal * 1.1, 6);
    expect(breakdown.costPerPortion).toBeCloseTo((subtotal * 1.1) / 24, 6);
    expect(breakdown.suggestedPrice).toBeCloseTo(breakdown.costPerPortion / 0.7, 6);
  });

  it("rejects a zero yield quantity", () => {
    const bad: Recipe = { ...recipe, yieldQuantity: 0 };
    expect(() => recipeCostBreakdown(bad, lines, byId)).toThrow(InvalidInputError);
  });
});

describe("scaleRecipe", () => {
  const recipe: Recipe = {
    id: "recipe-1",
    kitchenId: "kitchen-1",
    name: "Butter Cookies",
    yieldQuantity: 24,
    yieldUnit: "cookies",
    laborMinutes: 30,
    laborHourlyRate: 20,
    overheadPercent: 10,
    packagingCost: 2,
    targetMarginPercent: 30,
  };
  const lines: RecipeIngredientLine[] = [
    { id: "l1", recipeId: recipe.id, ingredientId: flour.id, quantity: 500, unit: "g" },
  ];

  it("scales ingredient quantities, packaging, and labor linearly", () => {
    const { recipe: scaled, lines: scaledLines } = scaleRecipe(recipe, lines, 48);
    expect(scaled.yieldQuantity).toBe(48);
    expect(scaled.packagingCost).toBeCloseTo(4, 6);
    expect(scaled.laborMinutes).toBeCloseTo(60, 6);
    expect(scaledLines[0].quantity).toBeCloseTo(1000, 6);
    // percentage fields are untouched
    expect(scaled.overheadPercent).toBe(10);
    expect(scaled.targetMarginPercent).toBe(30);
  });

  it("rejects a non-positive new yield", () => {
    expect(() => scaleRecipe(recipe, lines, 0)).toThrow(InvalidInputError);
  });
});
