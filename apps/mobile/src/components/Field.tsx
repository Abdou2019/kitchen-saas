import { Text, View } from "react-native";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View className="mb-4">
      <Text className="mb-1.5 text-sm font-medium text-foreground">{label}</Text>
      {children}
    </View>
  );
}
