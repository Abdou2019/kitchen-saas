import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getKitchen } from "@kitchen/shared";
import { OnboardingForm } from "@/components/onboarding-form";

export default async function OnboardingPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const kitchen = await getKitchen(supabase);
  if (kitchen) redirect("/dashboard");

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-foreground">Set up your kitchen</h1>
          <p className="mt-1 text-sm text-muted">
            This becomes your workspace for ingredients and recipes.
          </p>
        </div>
        <OnboardingForm />
      </div>
    </div>
  );
}
