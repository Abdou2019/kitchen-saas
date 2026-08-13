import { Text, View } from "react-native";

type Tone = "neutral" | "success" | "warning" | "danger";

const TONE_STYLES: Record<Tone, { container: string; text: string }> = {
  neutral: { container: "bg-border/60", text: "text-foreground" },
  success: { container: "bg-success-bg", text: "text-success" },
  warning: { container: "bg-warning-bg", text: "text-warning" },
  danger: { container: "bg-danger-bg", text: "text-danger" },
};

export function Badge({ tone = "neutral", children }: { tone?: Tone; children: React.ReactNode }) {
  const styles = TONE_STYLES[tone];
  return (
    <View className={`self-start rounded-full px-2.5 py-1 ${styles.container}`}>
      <Text className={`text-xs font-medium ${styles.text}`}>{children}</Text>
    </View>
  );
}
