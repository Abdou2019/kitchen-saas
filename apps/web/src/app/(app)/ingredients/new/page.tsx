import { requireBakery } from "@/lib/session";
import { IngredientForm } from "@/components/ingredient-form";

export default async function NewIngredientPage() {
  const { bakery } = await requireBakery();

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">Add ingredient</h1>
      <IngredientForm bakeryId={bakery.id} currency={bakery.currency} />
    </div>
  );
}
