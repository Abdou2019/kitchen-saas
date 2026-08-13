import { Text, View, type ViewProps } from "react-native";

export function Card({ className, ...props }: ViewProps & { className?: string }) {
  return (
    <View
      className={`rounded-xl border border-border bg-surface p-4 ${className ?? ""}`}
      {...props}
    />
  );
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <Text className="text-base font-semibold text-foreground">{children}</Text>;
}

export function CardDescription({ children }: { children: React.ReactNode }) {
  return <Text className="mt-1 text-sm text-muted">{children}</Text>;
}
