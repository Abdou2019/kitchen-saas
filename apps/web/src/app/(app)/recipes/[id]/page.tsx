import { notFound } from "next/navigation";
import { requireBakery } from "@/lib/session";
import { getRecipeWithLines, listIngredients } from "@kitchen/shared";
import { RecipeEditor } from "@/components/recipe-editor";

export default async function EditRecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, bakery } = await requireBakery();
  const [ingredients, recipeWithLines] = await Promise.all([
    listIngredients(supabase, bakery.id),
    getRecipeWithLines(supabase, id),
  ]);

  if (!recipeWithLines || recipeWithLines.recipe.bakeryId !== bakery.id) notFound();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">{recipeWithLines.recipe.name}</h1>
      <RecipeEditor bakeryId={bakery.id} currency={bakery.currency} ingredients={ingredients} initial={recipeWithLines} />
    </div>
  );
}
