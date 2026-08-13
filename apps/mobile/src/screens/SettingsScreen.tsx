import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { updateBakery } from "@kitchen/shared";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/session";
import { COMMON_CURRENCIES, OTHER_CURRENCIES } from "@/lib/currencies";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Field } from "@/components/Field";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";

export function SettingsScreen() {
  const { bakery, refreshBakery } = useSession();
  const [name, setName] = useState(bakery?.name ?? "");
  const [currency, setCurrency] = useState(bakery?.currency ?? "USD");
  const [defaultOverheadPercent, setDefaultOverheadPercent] = useState(
    bakery?.defaultOverheadPercent.toString() ?? "0",
  );
  const [defaultLaborHourlyRate, setDefaultLaborHourlyRate] = useState(
    bakery?.defaultLaborHourlyRate.toString() ?? "0",
  );
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSave() {
    if (!bakery) return;
    setLoading(true);
    setError(null);
    setSaved(false);
    try {
      await updateBakery(supabase, {
        ...bakery,
        name,
        currency,
        defaultOverheadPercent: Number(defaultOverheadPercent) || 0,
        defaultLaborHourlyRate: Number(defaultLaborHourlyRate) || 0,
      });
      await refreshBakery();
      setSaved(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  if (!bakery) return null;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerClassName="p-4 gap-4">
        <Card>
          <Field label="Bakery name">
            <Input value={name} onChangeText={setName} />
          </Field>
          <Field label="Currency">
            <Select
              value={currency}
              onChange={setCurrency}
              options={[...COMMON_CURRENCIES, ...OTHER_CURRENCIES].map((c) => ({ value: c.code, label: c.label }))}
            />
          </Field>
          <View className="flex-row gap-3">
            <View className="flex-1">
              <Field label="Default overhead %">
                <Input
                  keyboardType="decimal-pad"
                  value={defaultOverheadPercent}
                  onChangeText={setDefaultOverheadPercent}
                />
              </Field>
            </View>
            <View className="flex-1">
              <Field label={`Default labor rate (${currency}/hr)`}>
                <Input
                  keyboardType="decimal-pad"
                  value={defaultLaborHourlyRate}
                  onChangeText={setDefaultLaborHourlyRate}
                />
              </Field>
            </View>
          </View>
          {error && <Text className="mb-3 text-sm text-danger">{error}</Text>}
          {saved && !error && <Text className="mb-3 text-sm text-success">Saved.</Text>}
          <Button title={loading ? "Saving…" : "Save settings"} loading={loading} onPress={handleSave} />
        </Card>

        <Button title="Sign out" variant="secondary" onPress={handleSignOut} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
