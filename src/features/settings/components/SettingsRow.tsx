import { Pressable, StyleSheet, Text } from "react-native";
import { SymbolView, type SymbolViewProps } from "expo-symbols";

import { useTheme } from "@/hooks/use-theme";

// One tappable row inside a SettingsGroup card
export function SettingsRow({
  icon,
  label,
  value,
  chevron = false,
  destructive = false,
  onPress,
}: {
  icon: SymbolViewProps["name"];
  label: string;
  value?: string;
  chevron?: boolean;
  destructive?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const color = destructive ? theme.error : theme.text;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.row,
        pressed && { backgroundColor: theme.backgroundSelected },
      ]}
    >
      <SymbolView
        name={icon}
        size={22}
        tintColor={destructive ? theme.error : theme.accent}
      />
      <Text style={[styles.label, { color }]}>{label}</Text>
      {value !== undefined && (
        <Text style={[styles.value, { color: theme.textSecondary }]}>
          {value}
        </Text>
      )}
      {chevron && (
        <SymbolView
          name={{ ios: "chevron.right", android: "chevron_right" }}
          size={16}
          tintColor={theme.textSecondary}
        />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  label: {
    flex: 1,
    fontSize: 16,
  },
  value: {
    fontSize: 15,
  },
});
