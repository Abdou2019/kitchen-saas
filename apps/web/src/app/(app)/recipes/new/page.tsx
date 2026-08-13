import { requireBakery } from "@/lib/session";
import { listIngredients } from "@kitchen/shared";
import { RecipeEditor } from "@/components/recipe-editor";

export default async function NewRecipePage() {
  const { supabase, bakery } = await requireBakery();
  const ingredients = await listIngredients(supabase, bakery.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">New recipe</h1>
      <RecipeEditor
        bakeryId={bakery.id}
        currency={bakery.currency}
        ingredients={ingredients}
        defaultOverheadPercent={bakery.defaultOverheadPercent}
        defaultLaborHourlyRate={bakery.defaultLaborHourlyRate}
      />
    </div>
  );
}
