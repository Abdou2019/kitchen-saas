import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Field } from "@/components/Field";
import { Input } from "@/components/Input";
import type { AuthStackParamList } from "@/navigation/types";

const WEB_APP_URL = process.env.EXPO_PUBLIC_WEB_APP_URL ?? "http://localhost:3000";

export function ForgotPasswordScreen({
  navigation,
}: NativeStackScreenProps<AuthStackParamList, "ForgotPassword">) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${WEB_APP_URL}/auth/callback?next=/reset-password`,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setSent(true);
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 bg-background"
    >
      <ScrollView contentContainerClassName="flex-1 items-center justify-center px-6">
        <Card className="w-full max-w-sm">
          {sent ? (
            <>
              <Text className="text-sm text-foreground">
                If an account exists for {email}, we&apos;ve sent a link to reset your password. Open it on a
                computer or your phone&apos;s browser to finish resetting it.
              </Text>
              <Pressable className="mt-4" onPress={() => navigation.navigate("Login")}>
                <Text className="text-center text-sm font-medium text-primary">Back to login</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text className="mb-4 text-sm text-muted">
                Enter your email and we&apos;ll send you a link to reset your password.
              </Text>
              <Field label="Email">
                <Input
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                />
              </Field>
              {error && <Text className="mb-3 text-sm text-danger">{error}</Text>}
              <Button
                title={loading ? "Sending…" : "Send reset link"}
                loading={loading}
                onPress={handleSubmit}
              />
              <Pressable className="mt-4" onPress={() => navigation.navigate("Login")}>
                <Text className="text-center text-sm text-muted">Back to login</Text>
              </Pressable>
            </>
          )}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
