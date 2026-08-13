import { requireBakery } from "@/lib/session";
import { SettingsForm } from "@/components/settings-form";

export default async function SettingsPage() {
  const { bakery } = await requireBakery();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
      <SettingsForm bakery={bakery} />
    </div>
  );
}
