import { ActivityIndicator, Pressable, Text, type PressableProps } from "react-native";

type Variant = "primary" | "secondary" | "danger" | "ghost";

const VARIANT_STYLES: Record<Variant, { container: string; text: string }> = {
  primary: { container: "bg-primary", text: "text-primary-foreground" },
  secondary: { container: "bg-surface border border-border", text: "text-foreground" },
  danger: { container: "bg-danger", text: "text-white" },
  ghost: { container: "bg-transparent", text: "text-foreground" },
};

export function Button({
  title,
  variant = "primary",
  loading = false,
  disabled,
  ...props
}: PressableProps & { title: string; variant?: Variant; loading?: boolean }) {
  const styles = VARIANT_STYLES[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      disabled={isDisabled}
      className={`h-11 flex-row items-center justify-center rounded-lg px-4 ${styles.container} ${isDisabled ? "opacity-50" : ""}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color="#fffaf3" />
      ) : (
        <Text className={`text-sm font-semibold ${styles.text}`}>{title}</Text>
      )}
    </Pressable>
  );
}
