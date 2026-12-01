import Link from "next/link";
import { requireKitchen } from "@/lib/session";
import { listIngredients, listRecipesWithLines } from "@kitchen/shared";
import { recipeCostBreakdown } from "@kitchen/shared";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";

export default async function RecipesPage() {
  const { supabase, kitchen } = await requireKitchen();
  const [ingredients, recipesWithLines] = await Promise.all([
    listIngredients(supabase, kitchen.id),
    listRecipesWithLines(supabase, kitchen.id),
  ]);
  const ingredientsById = Object.fromEntries(ingredients.map((i) => [i.id, i]));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-foreground">Recipes</h1>
        <Link href="/recipes/new">
          <Button>New recipe</Button>
        </Link>
      </div>

      {recipesWithLines.length === 0 ? (
        <Card>
          <CardTitle>No recipes yet</CardTitle>
          <CardDescription>Build your first recipe to see cost and pricing calculated automatically.</CardDescription>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {recipesWithLines.map(({ recipe, lines }) => {
            let breakdown = null;
            try {
              breakdown = recipeCostBreakdown(recipe, lines, ingredientsById);
            } catch {
              breakdown = null;
            }

            return (
              <Link key={recipe.id} href={`/recipes/${recipe.id}`}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardTitle>{recipe.name}</CardTitle>
                  <CardDescription>
                    {recipe.category ? `${recipe.category} · ` : ""}
                    Yields {recipe.yieldQuantity} {recipe.yieldUnit}
                  </CardDescription>
                  {breakdown ? (
                    <div className="mt-4 flex items-baseline justify-between">
                      <span className="text-sm text-muted">
                        {formatMoney(breakdown.costPerPortion, kitchen.currency)} cost
                      </span>
                      <span className="text-lg font-semibold text-foreground">
                        {formatMoney(breakdown.suggestedPrice, kitchen.currency)}
                      </span>
                    </div>
                  ) : (
                    <p className="mt-4 text-sm text-muted">Add ingredients to see cost</p>
                  )}
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
