import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/Button";
import { Card } from "@/components/Card";
import { Field } from "@/components/Field";
import { Input } from "@/components/Input";
import type { AuthStackParamList } from "@/navigation/types";

export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParamList, "Login">) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) setError(error.message);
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
          <Button title={loading ? "Signing in…" : "Sign in"} loading={loading} onPress={handleSubmit} />
          <Pressable className="mt-4" onPress={() => navigation.navigate("ForgotPassword")}>
            <Text className="text-center text-sm font-medium text-primary">Forgot password?</Text>
          </Pressable>
          <Pressable className="mt-3" onPress={() => navigation.navigate("Signup")}>
            <Text className="text-center text-sm text-muted">
              No account? <Text className="font-medium text-primary">Sign up</Text>
            </Text>
          </Pressable>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
