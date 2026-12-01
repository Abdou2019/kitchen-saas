"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import type { Ingredient, Unit } from "@kitchen/shared";
import { ingredientCostPerBaseUnit, unitCategory, deleteIngredient, saveIngredient } from "@kitchen/shared";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { formatUnitCost } from "@/lib/utils";

const UNITS: Unit[] = ["g", "kg", "ml", "l", "piece", "cup", "tbsp", "tsp"];

export function IngredientForm({
  kitchenId,
  currency,
  ingredient,
}: {
  kitchenId: string;
  currency: string;
  ingredient?: Ingredient;
}) {
  const router = useRouter();
  const [name, setName] = useState(ingredient?.name ?? "");
  const [purchaseUnit, setPurchaseUnit] = useState<Unit>(ingredient?.purchaseUnit ?? "g");
  const [packageSize, setPackageSize] = useState(ingredient?.packageSize?.toString() ?? "1");
  const [packageCost, setPackageCost] = useState(ingredient?.packageCost?.toString() ?? "0");
  const [wastePercent, setWastePercent] = useState(ingredient?.wastePercent?.toString() ?? "0");
  const [supplier, setSupplier] = useState(ingredient?.supplier ?? "");
  const [notes, setNotes] = useState(ingredient?.notes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const previewCost = (() => {
    const size = Number(packageSize);
    const cost = Number(packageCost);
    const waste = Number(wastePercent);
    if (!(size > 0) || Number.isNaN(cost) || waste < 0 || waste >= 100) return null;
    try {
      return ingredientCostPerBaseUnit({
        id: "preview",
        kitchenId,
        name,
        purchaseUnit,
        packageSize: size,
        packageCost: cost,
        wastePercent: waste,
      });
    } catch {
      return null;
    }
  })();

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    try {
      await saveIngredient(supabase, {
        id: ingredient?.id,
        kitchenId,
        name,
        purchaseUnit,
        packageSize: Number(packageSize),
        packageCost: Number(packageCost),
        wastePercent: Number(wastePercent),
        supplier: supplier || undefined,
        notes: notes || undefined,
      });
      router.push("/ingredients");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  async function handleDelete() {
    if (!ingredient) return;
    if (!confirm(`Delete "${ingredient.name}"? This can't be undone.`)) return;
    setLoading(true);
    const supabase = createClient();
    try {
      await deleteIngredient(supabase, ingredient.id);
      router.push("/ingredients");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete — it may still be used in a recipe.");
      setLoading(false);
    }
  }

  return (
    <Card>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Butter" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="packageSize">Package size</Label>
            <Input
              id="packageSize"
              type="number"
              min="0"
              step="any"
              required
              value={packageSize}
              onChange={(e) => setPackageSize(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="purchaseUnit">Unit</Label>
            <Select
              id="purchaseUnit"
              value={purchaseUnit}
              onChange={(e) => setPurchaseUnit(e.target.value as Unit)}
            >
              {UNITS.map((u) => (
                <option key={u} value={u}>
                  {u} ({unitCategory(u)})
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="packageCost">Package cost ({currency})</Label>
            <Input
              id="packageCost"
              type="number"
              min="0"
              step="any"
              required
              value={packageCost}
              onChange={(e) => setPackageCost(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="wastePercent">Waste %</Label>
            <Input
              id="wastePercent"
              type="number"
              min="0"
              max="99.9"
              step="any"
              value={wastePercent}
              onChange={(e) => setWastePercent(e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="supplier">Supplier (optional)</Label>
          <Input id="supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} />
        </div>

        <div>
          <Label htmlFor="notes">Notes (optional)</Label>
          <Input id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
        </div>

        {previewCost !== null && (
          <p className="text-sm text-muted">
            ≈ {formatUnitCost(previewCost, currency)} per {unitCategory(purchaseUnit) === "count" ? "piece" : unitCategory(purchaseUnit) === "weight" ? "gram" : "ml"}
            {Number(wastePercent) > 0 ? " (waste-adjusted)" : ""}
          </p>
        )}

        {error && <p className="text-sm text-danger">{error}</p>}

        <div className="flex items-center justify-between pt-2">
          <div className="flex gap-3">
            <Button type="submit" disabled={loading}>
              {loading ? "Saving…" : ingredient ? "Save changes" : "Add ingredient"}
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push("/ingredients")}>
              Cancel
            </Button>
          </div>
          {ingredient && (
            <Button type="button" variant="danger" onClick={handleDelete} disabled={loading}>
              Delete
            </Button>
          )}
        </div>
      </form>
    </Card>
  );
}
