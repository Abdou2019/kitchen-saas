import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Field } from "@/components/Field";
import { Input } from "@/components/Input";
import type { AuthStackParamList } from "@/navigation/types";

export function SignupScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, "Signup">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirmationSent, setConfirmationSent] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }
    if (!data.session) {
      setConfirmationSent(true);
    }
    // If a session comes back immediately (email confirmation disabled),
    // SessionProvider picks it up via onAuthStateChange and the root
    // navigator routes to onboarding automatically.
  }

  if (confirmationSent) {
    return (
      <View className="flex-1 items-center justify-center bg-background px-6">
        <Card className="w-full max-w-sm">
          <Text className="text-sm text-foreground">
            Check <Text className="font-medium">{email}</Text> for a confirmation link, then come back
            and log in.
          </Text>
          <Pressable className="mt-4" onPress={() => navigation.navigate("Login")}>
            <Text className="text-sm font-medium text-primary">Back to login</Text>
          </Pressable>
        </Card>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerClassName="flex-1 items-center justify-center px-6">
        <View className="mb-8 items-center">
          <Text className="text-2xl font-semibold text-foreground">Kitchen</Text>
          <Text className="mt-1 text-sm text-muted">Recipe costing & margins for restaurant, hotel, and chef kitchens</Text>
        </View>
        <Card className="w-full max-w-sm">
          <Field label="Email">
            <Input
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
          </Field>
          <Field label="Password">
            <Input secureTextEntry value={password} onChangeText={setPassword} />
          </Field>
          {error && <Text className="mb-3 text-sm text-danger">{error}</Text>}
          <Button
            title={loading ? "Creating account…" : "Create account"}
            loading={loading}
            onPress={handleSubmit}
          />
          <Pressable className="mt-4" onPress={() => navigation.navigate("Login")}>
            <Text className="text-center text-sm text-muted">
              Already have an account? <Text className="font-medium text-primary">Sign in</Text>
            </Text>
          </Pressable>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
