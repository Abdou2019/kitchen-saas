import { useCallback, useState } from "react";
import { RefreshControl, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  listIngredients,
  listRecipesWithLines,
  marginPercentAtPrice,
  recipeCostBreakdown,
  type Ingredient,
  type Recipe,
  type RecipeCostBreakdown,
  type RecipeIngredientLine,
} from "@kitchen/shared";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/session";
import { Badge } from "@/components/Badge";
import { Card, CardDescription, CardTitle } from "@/components/Card";
import { formatMoney, formatPercent } from "@/lib/utils";

interface Row {
  recipe: Recipe;
  breakdown: RecipeCostBreakdown | null;
  actualMargin: number | null;
  underpriced: boolean;
}

export function DashboardScreen() {
  const { kitchen } = useSession();
  const [rows, setRows] = useState<Row[]>([]);
  const [ingredientCount, setIngredientCount] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!kitchen) return;
    const [ingredients, recipesWithLines] = await Promise.all([
      listIngredients(supabase, kitchen.id),
      listRecipesWithLines(supabase, kitchen.id),
    ]);
    setIngredientCount(ingredients.length);

    const ingredientsById: Record<string, Ingredient> = Object.fromEntries(
      ingredients.map((i) => [i.id, i]),
    );

    setRows(
      recipesWithLines.map(({ recipe, lines }: { recipe: Recipe; lines: RecipeIngredientLine[] }) => {
        let breakdown: RecipeCostBreakdown | null = null;
        try {
          breakdown = recipeCostBreakdown(recipe, lines, ingredientsById);
        } catch {
          breakdown = null;
        }
        const actualMargin =
          breakdown && recipe.sellingPrice
            ? marginPercentAtPrice(breakdown.costPerPortion, recipe.sellingPrice)
            : null;
        const underpriced = actualMargin !== null && actualMargin < recipe.targetMarginPercent;
        return { recipe, breakdown, actualMargin, underpriced };
      }),
    );
  }, [kitchen?.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (!kitchen) return null;
  const flagged = rows.filter((r) => r.underpriced);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="p-4 gap-4"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View>
        <Text className="text-2xl font-semibold text-foreground">{kitchen.name}</Text>
        <Text className="mt-1 text-sm text-muted">
          {rows.length} recipe{rows.length === 1 ? "" : "s"} · {ingredientCount} ingredient
          {ingredientCount === 1 ? "" : "s"}
        </Text>
      </View>

      {flagged.length > 0 && (
        <Card className="border-danger/40 bg-danger-bg/40">
          <CardTitle>
            {flagged.length} recipe{flagged.length === 1 ? "" : "s"} priced below target margin
          </CardTitle>
          <CardDescription>{flagged.map((r) => r.recipe.name).join(", ")}</CardDescription>
        </Card>
      )}

      {rows.length === 0 ? (
        <Card>
          <CardTitle>No recipes yet</CardTitle>
          <CardDescription>Add ingredients, then build a recipe from the Recipes tab.</CardDescription>
        </Card>
      ) : (
        rows.map(({ recipe, breakdown, actualMargin, underpriced }) => (
          <Card key={recipe.id}>
            <View className="flex-row items-center justify-between">
              <CardTitle>{recipe.name}</CardTitle>
              {actualMargin !== null && (
                <Badge tone={underpriced ? "danger" : "success"}>{formatPercent(actualMargin)}</Badge>
              )}
            </View>
            {breakdown ? (
              <View className="mt-2 flex-row justify-between">
                <Text className="text-sm text-muted">
                  {formatMoney(breakdown.costPerPortion, kitchen.currency)} cost
                </Text>
                <Text className="text-base font-semibold text-foreground">
                  {formatMoney(breakdown.suggestedPrice, kitchen.currency)}
                </Text>
              </View>
            ) : (
              <CardDescription>Add ingredients to see cost</CardDescription>
            )}
          </Card>
        ))
      )}
    </ScrollView>
  );
}
