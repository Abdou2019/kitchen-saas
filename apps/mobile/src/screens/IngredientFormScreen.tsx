import { useEffect, useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import {
  deleteIngredient,
  getIngredient,
  ingredientCostPerBaseUnit,
  saveIngredient,
  unitCategory,
  type Ingredient,
  type Unit,
} from "@kitchen/shared";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/session";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Field } from "@/components/Field";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";
import { formatUnitCost } from "@/lib/utils";
import type { IngredientsStackParamList } from "@/navigation/types";

const UNITS: Unit[] = ["g", "kg", "ml", "l", "piece", "cup", "tbsp", "tsp"];

export function IngredientFormScreen({
  route,
  navigation,
}: NativeStackScreenProps<IngredientsStackParamList, "IngredientForm">) {
  const { kitchen } = useSession();
  const id = route.params?.id;

  const [loadingInitial, setLoadingInitial] = useState(!!id);
  const [name, setName] = useState("");
  const [purchaseUnit, setPurchaseUnit] = useState<Unit>("g");
  const [packageSize, setPackageSize] = useState("1");
  const [packageCost, setPackageCost] = useState("0");
  const [wastePercent, setWastePercent] = useState("0");
  const [supplier, setSupplier] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;
    getIngredient(supabase, id).then((ingredient) => {
      if (ingredient) {
        setName(ingredient.name);
        setPurchaseUnit(ingredient.purchaseUnit);
        setPackageSize(ingredient.packageSize.toString());
        setPackageCost(ingredient.packageCost.toString());
        setWastePercent(ingredient.wastePercent.toString());
        setSupplier(ingredient.supplier ?? "");
      }
      setLoadingInitial(false);
    });
  }, [id]);

  useEffect(() => {
    navigation.setOptions({ title: id ? "Edit ingredient" : "Add ingredient" });
  }, [navigation, id]);

  const previewCost = (() => {
    const size = Number(packageSize);
    const cost = Number(packageCost);
    const waste = Number(wastePercent);
    if (!(size > 0) || Number.isNaN(cost) || waste < 0 || waste >= 100 || !kitchen) return null;
    try {
      const preview: Ingredient = {
        id: "preview",
        kitchenId: kitchen.id,
        name,
        purchaseUnit,
        packageSize: size,
        packageCost: cost,
        wastePercent: waste,
      };
      return ingredientCostPerBaseUnit(preview);
    } catch {
      return null;
    }
  })();

  async function handleSave() {
    if (!kitchen) return;
    setSaving(true);
    setError(null);
    try {
      await saveIngredient(supabase, {
        id,
        kitchenId: kitchen.id,
        name,
        purchaseUnit,
        packageSize: Number(packageSize),
        packageCost: Number(packageCost),
        wastePercent: Number(wastePercent),
        supplier: supplier || undefined,
      });
      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setSaving(false);
    }
  }

  function handleDelete() {
    if (!id) return;
    Alert.alert("Delete ingredient?", "This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setSaving(true);
          try {
            await deleteIngredient(supabase, id);
            navigation.goBack();
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Could not delete — it may still be used in a recipe.",
            );
            setSaving(false);
          }
        },
      },
    ]);
  }

  if (loadingInitial || !kitchen) return null;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerClassName="p-4">
        <Card>
          <Field label="Name">
            <Input value={name} onChangeText={setName} placeholder="Butter" />
          </Field>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="Package size">
                <Input keyboardType="decimal-pad" value={packageSize} onChangeText={setPackageSize} />
              </Field>
            </View>
            <View className="flex-1">
              <Field label="Unit">
                <Select
                  value={purchaseUnit}
                  onChange={(v) => setPurchaseUnit(v as Unit)}
                  options={UNITS.map((u) => ({ value: u, label: `${u} (${unitCategory(u)})` }))}
                />
              </Field>
            </View>
          </View>

          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label={`Package cost (${kitchen.currency})`}>
                <Input keyboardType="decimal-pad" value={packageCost} onChangeText={setPackageCost} />
              </Field>
            </View>
            <View className="flex-1">
              <Field label="Waste %">
                <Input keyboardType="decimal-pad" value={wastePercent} onChangeText={setWastePercent} />
              </Field>
            </View>
          </View>

          <Field label="Supplier (optional)">
            <Input value={supplier} onChangeText={setSupplier} />
          </Field>

          {previewCost !== null && (
            <Text className="mb-3 text-sm text-muted">
              ≈ {formatUnitCost(previewCost, kitchen.currency)} per{" "}
              {unitCategory(purchaseUnit) === "count" ? "piece" : unitCategory(purchaseUnit) === "weight" ? "gram" : "ml"}
            </Text>
          )}

          {error && <Text className="mb-3 text-sm text-danger">{error}</Text>}

          <Button title={saving ? "Saving…" : "Save"} loading={saving} onPress={handleSave} />

          {id && (
            <View className="mt-3">
              <Button title="Delete" variant="danger" disabled={saving} onPress={handleDelete} />
            </View>
          )}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
