import { StyleSheet, Text, View } from "react-native";
import { Host, Switch } from "@expo/ui";
import { SymbolView, type SymbolViewProps } from "expo-symbols";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { useTheme } from "@/hooks/use-theme";

// A settings row with a native switch on the right
export function SettingsSwitchRow({
  icon,
  label,
  value,
  onValueChange,
  showSeparator = false,
}: {
  icon: SymbolViewProps["name"];
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  showSeparator?: boolean;
}) {
  const theme = useTheme();
  const scheme = useColorScheme();

  return (
    <View>
      {showSeparator && (
        <View
          style={[styles.separator, { backgroundColor: theme.background }]}
        />
      )}
      <View style={styles.row}>
        <SymbolView name={icon} size={22} tintColor={theme.accent} />
        <Text style={[styles.label, { color: theme.text }]}>{label}</Text>
        <Host matchContents colorScheme={scheme ?? undefined}>
          <Switch value={value} onValueChange={onValueChange} />
        </Host>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  label: {
    flex: 1,
    fontSize: 16,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16 + 22 + 12,
  },
});
