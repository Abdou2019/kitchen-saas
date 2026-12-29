import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { createKitchen } from "@kitchen/shared";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/session";
import { COMMON_CURRENCIES, OTHER_CURRENCIES } from "@/lib/currencies";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Field } from "@/components/Field";
import { Input } from "@/components/Input";
import { Select } from "@/components/Select";

export function OnboardingScreen() {
  const { user, refreshKitchen } = useSession();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      await createKitchen(supabase, user.id, { name, currency });
      await refreshKitchen();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerClassName="flex-1 items-center justify-center px-6">
        <View className="mb-8 items-center">
          <Text className="text-2xl font-semibold text-foreground">Set up your kitchen</Text>
          <Text className="mt-1 text-center text-sm text-muted">
            This becomes your workspace for ingredients and recipes.
          </Text>
        </View>
        <Card className="w-full max-w-sm">
          <Field label="Kitchen name">
            <Input value={name} onChangeText={setName} placeholder="The Riverside Grill" />
          </Field>
          <Field label="Currency">
            <Select
              value={currency}
              onChange={setCurrency}
              options={[...COMMON_CURRENCIES, ...OTHER_CURRENCIES].map((c) => ({ value: c.code, label: c.label }))}
            />
          </Field>
          {error && <Text className="mb-3 text-sm text-danger">{error}</Text>}
          <Button
            title={loading ? "Creating…" : "Create kitchen"}
            loading={loading}
            disabled={!name}
            onPress={handleSubmit}
          />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
