"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import type { Ingredient, Recipe, RecipeIngredientLine, Unit } from "@kitchen/shared";
import {
  markupPercentAtPrice,
  marginPercentAtPrice,
  recipeCostBreakdown,
  scaleRecipe,
  unitCategory,
  deleteRecipe,
  replaceRecipeLines,
  saveRecipe,
} from "@kitchen/shared";
import { createClient } from "@/lib/supabase/client";
import { formatSupabaseError } from "@/lib/supabase/errors";
import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { cn, formatMoney, formatPercent } from "@/lib/utils";

const ALL_UNITS: Unit[] = ["g", "kg", "ml", "l", "piece", "cup", "tbsp", "tsp"];

interface LineRow {
  key: string;
  ingredientId: string;
  quantity: string;
  unit: Unit;
}

function newLineKey() {
  return Math.random().toString(36).slice(2);
}

export function RecipeEditor({
  kitchenId,
  currency,
  ingredients,
  initial,
  defaultOverheadPercent = 0,
  defaultLaborHourlyRate = 0,
}: {
  kitchenId: string;
  currency: string;
  ingredients: Ingredient[];
  initial?: { recipe: Recipe; lines: RecipeIngredientLine[] };
  defaultOverheadPercent?: number;
  defaultLaborHourlyRate?: number;
}) {
  const router = useRouter();
  const ingredientsById = useMemo(
    () => Object.fromEntries(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

  const [name, setName] = useState(initial?.recipe.name ?? "");
  const [category, setCategory] = useState(initial?.recipe.category ?? "");
  const [yieldQuantity, setYieldQuantity] = useState(initial?.recipe.yieldQuantity?.toString() ?? "12");
  const [yieldUnit, setYieldUnit] = useState(initial?.recipe.yieldUnit ?? "portions");
  const [laborMinutes, setLaborMinutes] = useState(initial?.recipe.laborMinutes?.toString() ?? "0");
  const [laborHourlyRate, setLaborHourlyRate] = useState(
    initial?.recipe.laborHourlyRate?.toString() ?? defaultLaborHourlyRate.toString(),
  );
  const [overheadPercent, setOverheadPercent] = useState(
    initial?.recipe.overheadPercent?.toString() ?? defaultOverheadPercent.toString(),
  );
  const [packagingCost, setPackagingCost] = useState(initial?.recipe.packagingCost?.toString() ?? "0");
  const [targetMarginPercent, setTargetMarginPercent] = useState(
    initial?.recipe.targetMarginPercent?.toString() ?? "30",
  );
  const [sellingPrice, setSellingPrice] = useState(initial?.recipe.sellingPrice?.toString() ?? "");
  const [notes, setNotes] = useState(initial?.recipe.notes ?? "");

  const [lines, setLines] = useState<LineRow[]>(
    (initial?.lines ?? []).map((l) => ({
      key: newLineKey(),
      ingredientId: l.ingredientId,
      quantity: l.quantity.toString(),
      unit: l.unit,
    })),
  );

  const [scaleTo, setScaleTo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function addLine() {
    setLines((prev) => [
      ...prev,
      { key: newLineKey(), ingredientId: ingredients[0]?.id ?? "", quantity: "0", unit: ingredients[0]?.purchaseUnit ?? "g" },
    ]);
  }

  function updateLine(key: string, patch: Partial<LineRow>) {
    setLines((prev) => prev.map((line) => (line.key === key ? { ...line, ...patch } : line)));
  }

  function removeLine(key: string) {
    setLines((prev) => prev.filter((line) => line.key !== key));
  }

  const draftRecipe: Recipe = {
    id: initial?.recipe.id ?? "draft",
    kitchenId,
    name,
    category: category || undefined,
    yieldQuantity: Number(yieldQuantity) || 0,
    yieldUnit,
    laborMinutes: Number(laborMinutes) || 0,
    laborHourlyRate: Number(laborHourlyRate) || 0,
    overheadPercent: Number(overheadPercent) || 0,
    packagingCost: Number(packagingCost) || 0,
    targetMarginPercent: Number(targetMarginPercent) || 0,
    sellingPrice: sellingPrice ? Number(sellingPrice) : undefined,
    notes: notes || undefined,
  };

  const draftLines: RecipeIngredientLine[] = lines
    .filter((l) => l.ingredientId)
    .map((l) => ({
      id: l.key,
      recipeId: draftRecipe.id,
      ingredientId: l.ingredientId,
      quantity: Number(l.quantity) || 0,
      unit: l.unit,
    }));

  const { breakdown, breakdownError } = (() => {
    try {
      return { breakdown: recipeCostBreakdown(draftRecipe, draftLines, ingredientsById), breakdownError: null };
    } catch (err) {
      return { breakdown: null, breakdownError: err instanceof Error ? err.message : "Could not calculate cost" };
    }
  })();

  const actualMargin =
    breakdown && draftRecipe.sellingPrice ? marginPercentAtPrice(breakdown.costPerPortion, draftRecipe.sellingPrice) : null;
  const actualMarkup =
    breakdown && breakdown.costPerPortion > 0 && draftRecipe.sellingPrice
      ? markupPercentAtPrice(breakdown.costPerPortion, draftRecipe.sellingPrice)
      : null;
  const suggestedMarkup =
    breakdown && breakdown.costPerPortion > 0
      ? markupPercentAtPrice(breakdown.costPerPortion, breakdown.suggestedPrice)
      : null;

  function applyScale() {
    const target = Number(scaleTo);
    if (!(target > 0) || !(draftRecipe.yieldQuantity > 0)) return;
    try {
      const { recipe: scaledRecipe, lines: scaledLines } = scaleRecipe(draftRecipe, draftLines, target);
      setYieldQuantity(scaledRecipe.yieldQuantity.toString());
      setPackagingCost(scaledRecipe.packagingCost.toFixed(2));
      setLaborMinutes(scaledRecipe.laborMinutes.toFixed(1));
      setLines((prev) =>
        prev.map((line) => {
          const match = scaledLines.find((sl) => sl.id === line.key);
          return match ? { ...line, quantity: match.quantity.toFixed(3) } : line;
        }),
      );
      setScaleTo("");
    } catch {
      // ignore invalid scale input
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const linePayload = lines
      .filter((l) => l.ingredientId && Number(l.quantity) > 0)
      .map((l) => ({ ingredientId: l.ingredientId, quantity: Number(l.quantity), unit: l.unit }));

    if (linePayload.length === 0) {
      setError("Add at least one ingredient line (select an ingredient and a quantity greater than 0).");
      setLoading(false);
      return;
    }

    const supabase = createClient();
    try {
      const saved = await saveRecipe(supabase, {
        id: initial?.recipe.id,
        kitchenId,
        name,
        category: category || undefined,
        yieldQuantity: Number(yieldQuantity),
        yieldUnit,
        laborMinutes: Number(laborMinutes) || 0,
        laborHourlyRate: Number(laborHourlyRate) || 0,
        overheadPercent: Number(overheadPercent) || 0,
        packagingCost: Number(packagingCost) || 0,
        targetMarginPercent: Number(targetMarginPercent) || 0,
        sellingPrice: sellingPrice ? Number(sellingPrice) : undefined,
        notes: notes || undefined,
      });

      await replaceRecipeLines(supabase, saved.id, linePayload);

      router.push("/recipes");
      router.refresh();
    } catch (err) {
      console.error("Recipe save failed:", err);
      setError(formatSupabaseError(err));
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!initial) return;
    if (!confirm(`Delete "${initial.recipe.name}"? This can't be undone.`)) return;
    setLoading(true);
    const supabase = createClient();
    try {
      await deleteRecipe(supabase, initial.recipe.id);
      router.push("/recipes");
      router.refresh();
    } catch (err) {
      console.error("Recipe delete failed:", err);
      setError(formatSupabaseError(err));
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <Card>
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <Label htmlFor="name">Recipe name</Label>
              <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Butter Cookies" />
            </div>
            <div>
              <Label htmlFor="category">Category (optional)</Label>
              <Input id="category" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Cookies" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="yieldQuantity">Yield</Label>
                <Input
                  id="yieldQuantity"
                  type="number"
                  min="0"
                  step="any"
                  required
                  value={yieldQuantity}
                  onChange={(e) => setYieldQuantity(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="yieldUnit">Unit</Label>
                <Input id="yieldUnit" value={yieldUnit} onChange={(e) => setYieldUnit(e.target.value)} placeholder="cookies" />
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle>Ingredients</CardTitle>
          <div className="mt-4 space-y-3">
            {lines.map((line) => {
              const ingredient = ingredientsById[line.ingredientId];
              const allowedUnits = ingredient
                ? ALL_UNITS.filter((u) => unitCategory(u) === unitCategory(ingredient.purchaseUnit))
                : ALL_UNITS;

              return (
                <div key={line.key} className="flex items-center gap-2">
                  <Select
                    value={line.ingredientId}
                    onChange={(e) => {
                      const ing = ingredientsById[e.target.value];
                      updateLine(line.key, { ingredientId: e.target.value, unit: ing?.purchaseUnit ?? "g" });
                    }}
                    className="flex-1"
                  >
                    <option value="">Select an ingredient…</option>
                    {ingredients.map((ing) => (
                      <option key={ing.id} value={ing.id}>
                        {ing.name}
                      </option>
                    ))}
                  </Select>
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    value={line.quantity}
                    onChange={(e) => updateLine(line.key, { quantity: e.target.value })}
                    className="w-24"
                  />
                  <Select
                    value={line.unit}
                    onChange={(e) => updateLine(line.key, { unit: e.target.value as Unit })}
                    className="w-24"
                  >
                    {allowedUnits.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </Select>
                  <Button type="button" variant="ghost" size="sm" onClick={() => removeLine(line.key)}>
                    Remove
                  </Button>
                </div>
              );
            })}
            {ingredients.length === 0 ? (
              <p className="text-sm text-muted">Add ingredients first, then come back to build this recipe.</p>
            ) : (
              <Button type="button" variant="secondary" size="sm" onClick={addLine}>
                Add ingredient line
              </Button>
            )}
          </div>
        </Card>

        <Card>
          <CardTitle>Labor, overhead & packaging</CardTitle>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="laborMinutes">Labor time (minutes)</Label>
              <Input
                id="laborMinutes"
                type="number"
                min="0"
                step="any"
                value={laborMinutes}
                onChange={(e) => setLaborMinutes(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="laborHourlyRate">Labor rate ({currency}/hr)</Label>
              <Input
                id="laborHourlyRate"
                type="number"
                min="0"
                step="any"
                value={laborHourlyRate}
                onChange={(e) => setLaborHourlyRate(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="packagingCost">Packaging cost ({currency})</Label>
              <Input
                id="packagingCost"
                type="number"
                min="0"
                step="any"
                value={packagingCost}
                onChange={(e) => setPackagingCost(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="overheadPercent">Overhead %</Label>
              <Input
                id="overheadPercent"
                type="number"
                min="0"
                step="any"
                value={overheadPercent}
                onChange={(e) => setOverheadPercent(e.target.value)}
              />
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle>Pricing</CardTitle>
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="targetMarginPercent">Target margin %</Label>
              <Input
                id="targetMarginPercent"
                type="number"
                min="0"
                max="99.9"
                step="any"
                value={targetMarginPercent}
                onChange={(e) => setTargetMarginPercent(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="sellingPrice">Your current price ({currency}, optional)</Label>
              <Input
                id="sellingPrice"
                type="number"
                min="0"
                step="any"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
              />
            </div>
          </div>
        </Card>

        <Card>
          <Label htmlFor="notes">Notes (optional)</Label>
          <Input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Card>

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex items-center justify-between">
          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : initial ? "Save changes" : "Create recipe"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push("/recipes")}>
              Cancel
            </Button>
          </div>
          {initial && (
            <Button type="button" variant="danger" onClick={handleDelete} disabled={loading}>
              Delete
            </Button>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <Card className="sticky top-6">
          <CardTitle>Cost breakdown</CardTitle>
          {breakdownError ? (
            <p className="mt-3 text-sm text-muted">{breakdownError}</p>
          ) : breakdown ? (
            <div className="mt-4 space-y-3 text-sm">
              <Row
                label="Ingredients (usable)"
                value={formatMoney(breakdown.ingredientsUsableCost, currency)}
              />
              {breakdown.wasteCost > 0 ? (
                <div className="flex items-center justify-between">
                  <span className={cn("text-muted", breakdown.wasteHigh && "text-warning")}>
                    Waste / trim / spoilage
                    {breakdown.wasteHigh ? " · high" : ""}
                  </span>
                  <span className={cn(breakdown.wasteHigh && "font-medium text-warning")}>
                    {formatMoney(breakdown.wasteCost, currency)}
                  </span>
                </div>
              ) : null}
              <Row label="Ingredients total" value={formatMoney(breakdown.ingredientsCost, currency)} bold />
              <Row label="Labor" value={formatMoney(breakdown.laborCost, currency)} />
              <Row label="Packaging" value={formatMoney(breakdown.packagingCost, currency)} />
              <Row label="Overhead" value={formatMoney(breakdown.overheadCost, currency)} />
              <div className="border-t border-border pt-3">
                <Row label="Total cost" value={formatMoney(breakdown.totalCost, currency)} bold />
                <Row
                  label={`Cost / ${yieldUnit || "unit"}`}
                  value={formatMoney(breakdown.costPerPortion, currency)}
                  bold
                />
              </div>
              <div className="rounded-lg bg-success-bg p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-success">
                  Suggested price at {formatPercent(draftRecipe.targetMarginPercent)} margin
                </p>
                <p className="mt-1 text-xl font-semibold text-success">
                  {formatMoney(breakdown.suggestedPrice, currency)}
                </p>
                {suggestedMarkup !== null && (
                  <p className="mt-0.5 text-xs text-success/80">= {formatPercent(suggestedMarkup)} markup on cost</p>
                )}
              </div>
              {draftRecipe.sellingPrice ? (
                <div
                  className={cn(
                    "rounded-lg p-3",
                    actualMargin !== null && actualMargin < draftRecipe.targetMarginPercent
                      ? "bg-danger-bg"
                      : "bg-border/30",
                  )}
                >
                  <p className="text-xs font-medium uppercase tracking-wide text-muted">
                    At your price of {formatMoney(draftRecipe.sellingPrice, currency)}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge
                      tone={
                        actualMargin !== null && actualMargin < draftRecipe.targetMarginPercent
                          ? "danger"
                          : "success"
                      }
                    >
                      {actualMargin !== null ? formatPercent(actualMargin) : "—"} margin
                    </Badge>
                    <span className="text-xs text-muted">
                      ({actualMarkup !== null ? formatPercent(actualMarkup) : "—"} markup)
                    </span>
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </Card>

        <Card>
          <CardTitle>Scale batch</CardTitle>
          <p className="mt-1 text-sm text-muted">
            Recompute ingredient quantities, labor time, and packaging for a new yield.
          </p>
          <div className="mt-3 flex gap-2">
            <Input
              type="number"
              min="0"
              step="any"
              placeholder={`New yield (currently ${yieldQuantity})`}
              value={scaleTo}
              onChange={(e) => setScaleTo(e.target.value)}
            />
            <Button type="button" variant="secondary" onClick={applyScale}>
              Scale
            </Button>
          </div>
        </Card>
      </div>
    </form>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between", bold && "font-semibold text-foreground")}>
      <span className={cn(!bold && "text-muted")}>{label}</span>
      <span>{value}</span>
    </div>
  );
}
