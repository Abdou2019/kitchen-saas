import { useCallback, useLayoutEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  listIngredients,
  listRecipesWithLines,
  recipeCostBreakdown,
  type Ingredient,
  type Recipe,
  type RecipeIngredientLine,
} from "@kitchen/shared";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/session";
import { Card } from "@/components/Card";
import { formatMoney } from "@/lib/utils";
import type { RecipesStackParamList } from "@/navigation/types";

export function RecipesListScreen({
  navigation,
}: NativeStackScreenProps<RecipesStackParamList, "RecipesList">) {
  const { kitchen } = useSession();
  const [rows, setRows] = useState<Array<{ recipe: Recipe; lines: RecipeIngredientLine[] }>>([]);
  const [ingredientsById, setIngredientsById] = useState<Record<string, Ingredient>>({});
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!kitchen) return;
    const [ingredients, recipesWithLines] = await Promise.all([
      listIngredients(supabase, kitchen.id),
      listRecipesWithLines(supabase, kitchen.id),
    ]);
    setIngredientsById(Object.fromEntries(ingredients.map((i) => [i.id, i])));
    setRows(recipesWithLines);
  }, [kitchen?.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => navigation.navigate("RecipeEditor", {})}>
          <Text className="text-base font-semibold text-primary">New</Text>
        </Pressable>
      ),
    });
  }, [navigation]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (!kitchen) return null;

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="p-4 gap-3"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {rows.length === 0 ? (
        <Card>
          <Text className="text-base font-semibold text-foreground">No recipes yet</Text>
          <Text className="mt-1 text-sm text-muted">
            Build your first recipe to see cost and pricing calculated automatically.
          </Text>
        </Card>
      ) : (
        rows.map(({ recipe, lines }) => {
          let breakdown = null;
          try {
            breakdown = recipeCostBreakdown(recipe, lines, ingredientsById);
          } catch {
            breakdown = null;
          }
          return (
            <Pressable
              key={recipe.id}
              onPress={() => navigation.navigate("RecipeEditor", { id: recipe.id })}
            >
              <Card>
                <Text className="text-base font-semibold text-foreground">{recipe.name}</Text>
                <Text className="mt-1 text-sm text-muted">
                  {recipe.category ? `${recipe.category} · ` : ""}
                  Yields {recipe.yieldQuantity} {recipe.yieldUnit}
                </Text>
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
                  <Text className="mt-2 text-sm text-muted">Add ingredients to see cost</Text>
                )}
              </Card>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}
