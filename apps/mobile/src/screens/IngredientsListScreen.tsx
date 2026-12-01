import { useCallback, useLayoutEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ingredientCostPerBaseUnit, listIngredients, unitCategory, type Ingredient } from "@kitchen/shared";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/session";
import { Card } from "@/components/Card";
import { formatMoney, formatUnitCost } from "@/lib/utils";
import type { IngredientsStackParamList } from "@/navigation/types";

function baseLabel(ingredient: Ingredient) {
  const category = unitCategory(ingredient.purchaseUnit);
  if (category === "count") return "piece";
  if (category === "weight") return "g";
  return "ml";
}

export function IngredientsListScreen({
  navigation,
}: NativeStackScreenProps<IngredientsStackParamList, "IngredientsList">) {
  const { kitchen } = useSession();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!kitchen) return;
    setIngredients(await listIngredients(supabase, kitchen.id));
  }, [kitchen?.id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => navigation.navigate("IngredientForm", {})}>
          <Text className="text-base font-semibold text-primary">Add</Text>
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
      {ingredients.length === 0 ? (
        <Card>
          <Text className="text-base font-semibold text-foreground">No ingredients yet</Text>
          <Text className="mt-1 text-sm text-muted">
            Add what you buy so recipes can be costed automatically.
          </Text>
        </Card>
      ) : (
        ingredients.map((ingredient) => {
          let costPerBase: number | null = null;
          try {
            costPerBase = ingredientCostPerBaseUnit(ingredient);
          } catch {
            costPerBase = null;
          }
          return (
            <Pressable
              key={ingredient.id}
              onPress={() => navigation.navigate("IngredientForm", { id: ingredient.id })}
            >
              <Card>
                <View className="flex-row items-center justify-between">
                  <Text className="text-base font-semibold text-foreground">{ingredient.name}</Text>
                  {costPerBase !== null && (
                    <Text className="text-sm text-muted">
                      {formatUnitCost(costPerBase, kitchen.currency)}/{baseLabel(ingredient)}
                    </Text>
                  )}
                </View>
                <Text className="mt-1 text-sm text-muted">
                  {ingredient.packageSize} {ingredient.purchaseUnit} ·{" "}
                  {formatMoney(ingredient.packageCost, kitchen.currency)}
                  {ingredient.wastePercent > 0 ? ` · ${ingredient.wastePercent}% waste` : ""}
                </Text>
              </Card>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}
