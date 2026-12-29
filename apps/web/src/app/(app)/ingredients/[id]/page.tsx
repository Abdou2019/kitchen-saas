import { notFound } from "next/navigation";
import { requireKitchen } from "@/lib/session";
import { getIngredient } from "@kitchen/shared";
import { IngredientForm } from "@/components/ingredient-form";

export default async function EditIngredientPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, kitchen } = await requireKitchen();
  const ingredient = await getIngredient(supabase, id);

  if (!ingredient || ingredient.kitchenId !== kitchen.id) notFound();

  return (
    <div className="max-w-lg space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">Edit ingredient</h1>
      <IngredientForm kitchenId={kitchen.id} currency={kitchen.currency} ingredient={ingredient} />
    </div>
  );
}
