import { Pressable, StyleSheet, Text } from "react-native";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";

export function SeeAllCard({
  count,
  onPress,
  width = 120,
}: {
  count: number;
  onPress: () => void;
  /** Cell width, computed by the grid so 3 cards fit per row */
  width?: number;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const height = Math.round((width * 180) / 120);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={t("watchlist.seeAll", { count })}
      style={({ pressed }) => [
        styles.card,
        { width, height, backgroundColor: theme.backgroundElement },
        pressed && { backgroundColor: theme.backgroundSelected },
      ]}
    >
      <SymbolView
        name={{ ios: "square.grid.2x2", android: "grid_view" }}
        size={28}
        tintColor={theme.accent}
      />
      <Text style={[styles.label, { color: theme.text }]}>
        {t("watchlist.seeAll", { count })}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
});
