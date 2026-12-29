import { notFound } from "next/navigation";
import { requireKitchen } from "@/lib/session";
import { getRecipeWithLines, listIngredients } from "@kitchen/shared";
import { RecipeEditor } from "@/components/recipe-editor";

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, kitchen } = await requireKitchen();
  const [ingredients, recipeWithLines] = await Promise.all([
    listIngredients(supabase, kitchen.id),
    getRecipeWithLines(supabase, id),
  ]);

  if (!recipeWithLines || recipeWithLines.recipe.kitchenId !== kitchen.id) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">{recipeWithLines.recipe.name}</h1>
      <RecipeEditor kitchenId={kitchen.id} currency={kitchen.currency} ingredients={ingredients} initial={recipeWithLines} />
    </div>
  );
}
