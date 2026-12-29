import Link from "next/link";
import { requireKitchen } from "@/lib/session";
import { listIngredients } from "@kitchen/shared";
import { ingredientCostPerBaseUnit, unitCategory } from "@kitchen/shared";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { formatMoney, formatUnitCost } from "@/lib/utils";

export default async function IngredientsPage() {
  const { supabase, kitchen } = await requireKitchen();
  const ingredients = await listIngredients(supabase, kitchen.id);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Ingredients</h1>
        <Link href="/ingredients/new">
          <Button>Add ingredient</Button>
        </Link>
      </div>

      {ingredients.length === 0 ? (
        <Card>
          <CardTitle>No ingredients yet</CardTitle>
          <CardDescription>Add the ingredients you buy so recipes can be costed automatically.</CardDescription>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-border/30 text-left text-xs font-medium uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Package</th>
                <th className="px-4 py-3">Waste</th>
                <th className="px-4 py-3">Cost / base unit</th>
                <th className="px-4 py-3">Supplier</th>
              </tr>
            </thead>
            <tbody>
              {ingredients.map((ingredient) => {
                let costPerBase: number | null = null;
                try {
                  costPerBase = ingredientCostPerBaseUnit(ingredient);
                } catch {
                  costPerBase = null;
                }
                const baseLabel = unitCategory(ingredient.purchaseUnit) === "count" ? "piece" : unitCategory(ingredient.purchaseUnit) === "weight" ? "g" : "ml";

                return (
                  <tr key={ingredient.id} className="border-t border-border">
                    <td className="px-4 py-3">
                      <Link
                        href={`/ingredients/${ingredient.id}`}
                        className="font-medium text-foreground hover:underline"
                      >
                        {ingredient.name}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-foreground">
                      {ingredient.packageSize} {ingredient.purchaseUnit} · {formatMoney(ingredient.packageCost, kitchen.currency)}
                    </td>
                    <td className="px-4 py-3 text-foreground">{ingredient.wastePercent}%</td>
                    <td className="px-4 py-3 text-foreground">
                      {costPerBase !== null ? `${formatUnitCost(costPerBase, kitchen.currency)} / ${baseLabel}` : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted">{ingredient.supplier || "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
