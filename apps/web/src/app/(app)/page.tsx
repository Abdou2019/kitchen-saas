import Link from "next/link";
import { requireKitchen } from "@/lib/session";
import {
  listIngredients,
  listRecipesWithLines,
  recipeCostBreakdown,
  marginPercentAtPrice,
  type RecipeCostBreakdown,
} from "@kitchen/shared";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatMoney, formatPercent } from "@/lib/utils";

export default async function DashboardPage() {
  const { supabase, kitchen } = await requireKitchen();
  const [ingredients, recipesWithLines] = await Promise.all([
    listIngredients(supabase, kitchen.id),
    listRecipesWithLines(supabase, kitchen.id),
  ]);
  const ingredientsById = Object.fromEntries(ingredients.map((i) => [i.id, i]));

  const rows = recipesWithLines.map(({ recipe, lines }) => {
    let breakdown: RecipeCostBreakdown | null = null;
    let error: string | null = null;
    try {
      breakdown = recipeCostBreakdown(recipe, lines, ingredientsById);
    } catch (err) {
      error = err instanceof Error ? err.message : "Could not calculate cost";
    }

    const actualMargin =
      breakdown && recipe.sellingPrice
        ? marginPercentAtPrice(breakdown.costPerPortion, recipe.sellingPrice)
        : null;
    const underpriced = actualMargin !== null && actualMargin < recipe.targetMarginPercent;

    return { recipe, breakdown, error, actualMargin, underpriced };
  });

  const flagged = rows.filter((r) => r.underpriced);

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            {kitchen.name} · {recipesWithLines.length} recipe
            {recipesWithLines.length === 1 ? "" : "s"} · {ingredients.length} ingredient
            {ingredients.length === 1 ? "" : "s"}
          </p>
        </div>
        <Link href="/recipes/new">
          <Button>New recipe</Button>
        </Link>
      </div>

      {flagged.length > 0 && (
        <Card className="border-danger/40 bg-danger-bg/40">
          <CardTitle className="text-danger">
            {flagged.length} recipe{flagged.length === 1 ? "" : "s"} priced below target margin
          </CardTitle>
          <CardDescription className="text-danger/80">
            {flagged.map((r) => r.recipe.name).join(", ")}
          </CardDescription>
        </Card>
      )}

      {rows.length === 0 ? (
        <Card>
          <CardTitle>No recipes yet</CardTitle>
          <CardDescription>
            Add your ingredients first, then build a recipe to see live cost and margin numbers.
          </CardDescription>
          <div className="mt-4 flex gap-3">
            <Link href="/ingredients/new">
              <Button variant="secondary">Add an ingredient</Button>
            </Link>
            <Link href="/recipes/new">
              <Button>New recipe</Button>
            </Link>
          </div>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-border/30 text-left text-xs font-medium uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Recipe</th>
                <th className="px-4 py-3">Cost / portion</th>
                <th className="px-4 py-3">Suggested price</th>
                <th className="px-4 py-3">Your price</th>
                <th className="px-4 py-3">Margin</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ recipe, breakdown, error, actualMargin, underpriced }) => (
                <tr key={recipe.id} className="border-t border-border">
                  <td className="px-4 py-3">
                    <Link href={`/recipes/${recipe.id}`} className="font-medium text-foreground hover:underline">
                      {recipe.name}
                    </Link>
                  </td>
                  {error || !breakdown ? (
                    <td colSpan={4} className="px-4 py-3 text-muted">
                      {error ?? "Add ingredients to see cost"}
                    </td>
                  ) : (
                    <>
                      <td className="px-4 py-3 text-foreground">
                        {formatMoney(breakdown.costPerPortion, kitchen.currency)}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {formatMoney(breakdown.suggestedPrice, kitchen.currency)}
                      </td>
                      <td className="px-4 py-3 text-foreground">
                        {recipe.sellingPrice ? formatMoney(recipe.sellingPrice, kitchen.currency) : "—"}
                      </td>
                      <td className="px-4 py-3">
                        {actualMargin === null ? (
                          <Badge tone="neutral">not set</Badge>
                        ) : (
                          <Badge tone={underpriced ? "danger" : "success"}>
                            {formatPercent(actualMargin)}
                          </Badge>
                        )}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
