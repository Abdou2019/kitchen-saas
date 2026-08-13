import { TextInput, type TextInputProps } from "react-native";

export function Input(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor="#8a7a68"
      className="h-11 rounded-lg border border-border bg-surface px-3 text-base text-foreground"
      {...props}
    />
  );
}
