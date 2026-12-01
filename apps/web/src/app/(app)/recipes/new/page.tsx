import { requireKitchen } from "@/lib/session";
import { listIngredients } from "@kitchen/shared";
import { RecipeEditor } from "@/components/recipe-editor";

export default async function NewRecipePage() {
  const { supabase, kitchen } = await requireKitchen();
  const ingredients = await listIngredients(supabase, kitchen.id);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">New recipe</h1>
      <RecipeEditor
        kitchenId={kitchen.id}
        currency={kitchen.currency}
        ingredients={ingredients}
        defaultOverheadPercent={kitchen.defaultOverheadPercent}
        defaultLaborHourlyRate={kitchen.defaultLaborHourlyRate}
      />
    </div>
  );
}
