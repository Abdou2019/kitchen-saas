import { useEffect, useMemo, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  deleteRecipe,
  getRecipeWithLines,
  listIngredients,
  marginPercentAtPrice,
  markupPercentAtPrice,
  recipeCostBreakdown,
  replaceRecipeLines,
  saveRecipe,
  scaleRecipe,
  unitCategory,
  type Ingredient,
  type Recipe,
  type RecipeIngredientLine,
  type Unit,
} from "@kitchen/shared";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/session";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";
import { Card, CardTitle } from "@/components/Card";
import { Field } from "@/components/Field";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { formatMoney, formatPercent } from "@/lib/utils";
import type { RecipesStackParamList } from "@/navigation/types";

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

export function RecipeEditorScreen({
  route,
  navigation,
}: NativeStackScreenProps<RecipesStackParamList, "RecipeEditor">) {
  const { kitchen } = useSession();
  const id = route.params?.id;

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [yieldQuantity, setYieldQuantity] = useState("12");
  const [yieldUnit, setYieldUnit] = useState("portions");
  const [laborMinutes, setLaborMinutes] = useState("0");
  const [laborHourlyRate, setLaborHourlyRate] = useState("0");
  const [overheadPercent, setOverheadPercent] = useState("0");
  const [packagingCost, setPackagingCost] = useState("0");
  const [targetMarginPercent, setTargetMarginPercent] = useState("30");
  const [sellingPrice, setSellingPrice] = useState("");
  const [lines, setLines] = useState<LineRow[]>([]);
  const [scaleTo, setScaleTo] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!kitchen) return;
    (async () => {
      const [ingredientList, recipeWithLines] = await Promise.all([
        listIngredients(supabase, kitchen.id),
        id ? getRecipeWithLines(supabase, id) : Promise.resolve(null),
      ]);
      setIngredients(ingredientList);

      if (recipeWithLines) {
        const { recipe, lines: recipeLines } = recipeWithLines;
        setName(recipe.name);
        setCategory(recipe.category ?? "");
        setYieldQuantity(recipe.yieldQuantity.toString());
        setYieldUnit(recipe.yieldUnit);
        setLaborMinutes(recipe.laborMinutes.toString());
        setLaborHourlyRate(recipe.laborHourlyRate.toString());
        setOverheadPercent(recipe.overheadPercent.toString());
        setPackagingCost(recipe.packagingCost.toString());
        setTargetMarginPercent(recipe.targetMarginPercent.toString());
        setSellingPrice(recipe.sellingPrice?.toString() ?? "");
        setLines(
          recipeLines.map((l) => ({
            key: newLineKey(),
            ingredientId: l.ingredientId,
            quantity: l.quantity.toString(),
            unit: l.unit,
          })),
        );
      } else if (kitchen) {
        setLaborHourlyRate(kitchen.defaultLaborHourlyRate.toString());
        setOverheadPercent(kitchen.defaultOverheadPercent.toString());
      }
      setLoadingInitial(false);
    })();
  }, [kitchen?.id, id]);

  useEffect(() => {
    navigation.setOptions({ title: id ? "Edit recipe" : "New recipe" });
  }, [navigation, id]);

  const ingredientsById = useMemo(
    () => Object.fromEntries(ingredients.map((i) => [i.id, i])),
    [ingredients],
  );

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

  if (!kitchen || loadingInitial) return null;

  const draftRecipe: Recipe = {
    id: id ?? "draft",
    kitchenId: kitchen.id,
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

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const saved = await saveRecipe(supabase, {
        id,
        kitchenId: kitchen!.id,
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
      });

      await replaceRecipeLines(
        supabase,
        saved.id,
        lines
          .filter((l) => l.ingredientId && Number(l.quantity) > 0)
          .map((l) => ({ ingredientId: l.ingredientId, quantity: Number(l.quantity), unit: l.unit })),
      );

      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!id) return;
    Alert.alert("Delete recipe?", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setSaving(true);
          try {
            await deleteRecipe(supabase, id);
            navigation.goBack();
          } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
            setSaving(false);
          }
        },
      },
    ]);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerClassName="p-4 gap-4">
        <Card>
          <Field label="Recipe name">
            <Input value={name} onChangeText={setName} placeholder="Butter Cookies" />
          </Field>
          <Field label="Category (optional)">
            <Input value={category} onChangeText={setCategory} placeholder="Cookies" />
          </Field>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="Yield">
                <Input keyboardType="decimal-pad" value={yieldQuantity} onChangeText={setYieldQuantity} />
              </Field>
            </View>
            <View className="flex-1">
              <Field label="Unit">
                <Input value={yieldUnit} onChangeText={setYieldUnit} placeholder="cookies" />
              </Field>
            </View>
          </View>
        </Card>

        <Card>
          <CardTitle>Ingredients</CardTitle>
          <View className="mt-3 gap-3">
            {lines.map((line) => {
              const ingredient = ingredientsById[line.ingredientId];
              const allowedUnits = ingredient
                ? ALL_UNITS.filter((u) => unitCategory(u) === unitCategory(ingredient.purchaseUnit))
                : ALL_UNITS;
              return (
                <View key={line.key} className="gap-2 rounded-lg border border-border p-3">
                  <Select
                    value={line.ingredientId}
                    onChange={(v) => {
                      const ing = ingredientsById[v];
                      updateLine(line.key, { ingredientId: v, unit: ing?.purchaseUnit ?? "g" });
                    }}
                    options={[
                      { value: "", label: "Select an ingredient…" },
                      ...ingredients.map((ing) => ({ value: ing.id, label: ing.name })),
                    ]}
                  />
                  <View className="flex-row items-center gap-2">
                    <View className="flex-1">
                      <Input
                        keyboardType="decimal-pad"
                        value={line.quantity}
                        onChangeText={(v) => updateLine(line.key, { quantity: v })}
                      />
                    </View>
                    <View className="flex-1">
                      <Select
                        value={line.unit}
                        onChange={(v) => updateLine(line.key, { unit: v as Unit })}
                        options={allowedUnits.map((u) => ({ value: u, label: u }))}
                      />
                    </View>
                    <Pressable onPress={() => removeLine(line.key)} className="px-2 py-2">
                      <Text className="text-sm font-medium text-danger">Remove</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
            {ingredients.length === 0 ? (
              <Text className="text-sm text-muted">
                Add ingredients from the Ingredients tab first, then come back to build this recipe.
              </Text>
            ) : (
              <Button title="Add ingredient line" variant="secondary" onPress={addLine} />
            )}
          </View>
        </Card>

        <Card>
          <CardTitle>Labor, overhead & packaging</CardTitle>
          <View className="mt-3 flex-row gap-3">
            <View className="flex-1">
              <Field label="Labor (minutes)">
                <Input keyboardType="decimal-pad" value={laborMinutes} onChangeText={setLaborMinutes} />
              </Field>
            </View>
            <View className="flex-1">
              <Field label={`Labor rate (${kitchen.currency}/hr)`}>
                <Input keyboardType="decimal-pad" value={laborHourlyRate} onChangeText={setLaborHourlyRate} />
              </Field>
            </View>
          </View>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label={`Packaging (${kitchen.currency})`}>
                <Input keyboardType="decimal-pad" value={packagingCost} onChangeText={setPackagingCost} />
              </Field>
            </View>
            <View className="flex-1">
              <Field label="Overhead %">
                <Input keyboardType="decimal-pad" value={overheadPercent} onChangeText={setOverheadPercent} />
              </Field>
            </View>
          </View>
        </Card>

        <Card>
          <CardTitle>Pricing</CardTitle>
          <View className="mt-3 flex-row gap-3">
            <View className="flex-1">
              <Field label="Target margin %">
                <Input
                  keyboardType="decimal-pad"
                  value={targetMarginPercent}
                  onChangeText={setTargetMarginPercent}
                />
              </Field>
            </View>
            <View className="flex-1">
              <Field label={`Your price (${kitchen.currency}, optional)`}>
                <Input keyboardType="decimal-pad" value={sellingPrice} onChangeText={setSellingPrice} />
              </Field>
            </View>
          </View>
        </Card>

        <Card>
          <CardTitle>Cost breakdown</CardTitle>
          {breakdownError ? (
            <Text className="mt-2 text-sm text-muted">{breakdownError}</Text>
          ) : breakdown ? (
            <View className="mt-3 gap-2">
              <Row
                label="Ingredients (usable)"
                value={formatMoney(breakdown.ingredientsUsableCost, kitchen.currency)}
              />
              {breakdown.wasteCost > 0 ? (
                <Row
                  label={breakdown.wasteHigh ? "Waste · high" : "Waste / trim / spoilage"}
                  value={formatMoney(breakdown.wasteCost, kitchen.currency)}
                />
              ) : null}
              <Row label="Ingredients total" value={formatMoney(breakdown.ingredientsCost, kitchen.currency)} bold />
              <Row label="Labor" value={formatMoney(breakdown.laborCost, kitchen.currency)} />
              <Row label="Packaging" value={formatMoney(breakdown.packagingCost, kitchen.currency)} />
              <Row label="Overhead" value={formatMoney(breakdown.overheadCost, kitchen.currency)} />
              <View className="border-t border-border pt-2">
                <Row label="Total cost" value={formatMoney(breakdown.totalCost, kitchen.currency)} bold />
                <Row
                  label={`Cost / ${yieldUnit || "unit"}`}
                  value={formatMoney(breakdown.costPerPortion, kitchen.currency)}
                  bold
                />
              </View>
              <View className="rounded-lg bg-success-bg p-3">
                <Text className="text-xs font-medium uppercase tracking-wide text-success">
                  Suggested price at {formatPercent(draftRecipe.targetMarginPercent)} margin
                </Text>
                <Text className="mt-1 text-xl font-semibold text-success">
                  {formatMoney(breakdown.suggestedPrice, kitchen.currency)}
                </Text>
                {suggestedMarkup !== null && (
                  <Text className="mt-0.5 text-xs text-success">
                    = {formatPercent(suggestedMarkup)} markup on cost
                  </Text>
                )}
              </View>
              {draftRecipe.sellingPrice ? (
                <View
                  className={`rounded-lg p-3 ${actualMargin !== null && actualMargin < draftRecipe.targetMarginPercent ? "bg-danger-bg" : "bg-border/40"}`}
                >
                  <Text className="text-xs font-medium uppercase tracking-wide text-muted">
                    At your price of {formatMoney(draftRecipe.sellingPrice, kitchen.currency)}
                  </Text>
                  <View className="mt-1 flex-row items-center gap-2">
                    <Badge
                      tone={
                        actualMargin !== null && actualMargin < draftRecipe.targetMarginPercent
                          ? "danger"
                          : "success"
                      }
                    >
                      {actualMargin !== null ? formatPercent(actualMargin) : "—"} margin
                    </Badge>
                    <Text className="text-xs text-muted">
                      ({actualMarkup !== null ? formatPercent(actualMarkup) : "—"} markup)
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>
          ) : null}
        </Card>

        <Card>
          <CardTitle>Scale batch</CardTitle>
          <Text className="mt-1 text-sm text-muted">
            Recompute ingredient quantities, labor time, and packaging for a new yield.
          </Text>
          <View className="mt-3 flex-row items-center gap-2">
            <View className="flex-1">
              <Input
                keyboardType="decimal-pad"
                placeholder={`New yield (currently ${yieldQuantity})`}
                value={scaleTo}
                onChangeText={setScaleTo}
              />
            </View>
            <Button title="Scale" variant="secondary" onPress={applyScale} />
          </View>
        </Card>

        {error && <Text className="text-sm text-danger">{error}</Text>}

        <Button title={saving ? "Saving…" : id ? "Save changes" : "Create recipe"} loading={saving} onPress={handleSave} />
        {id && <Button title="Delete" variant="danger" disabled={saving} onPress={handleDelete} />}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <View className="flex-row items-center justify-between">
      <Text className={bold ? "font-semibold text-foreground" : "text-muted"}>{label}</Text>
      <Text className={bold ? "font-semibold text-foreground" : "text-foreground"}>{value}</Text>
    </View>
  );
}
