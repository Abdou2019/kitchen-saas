import { Picker } from "@react-native-picker/picker";
import { View } from "react-native";

export function Select<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
}) {
  return (
    <View className="rounded-lg border border-border bg-surface">
      <Picker selectedValue={value} onValueChange={(v) => onChange(v as T)}>
        {options.map((option) => (
          <Picker.Item key={option.value} label={option.label} value={option.value} />
        ))}
      </Picker>
    </View>
  );
}
