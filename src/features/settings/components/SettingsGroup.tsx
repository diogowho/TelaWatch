import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";

// A grouped card with a small header above it
export function SettingsGroup({
  title,
  children,
}: {
  title?: string;
  children: ReactNode;
}) {
  const theme = useTheme();

  return (
    <View style={styles.group}>
      {title !== undefined && (
        <Text style={[styles.title, { color: theme.textSecondary }]}>
          {title}
        </Text>
      )}
      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 6,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
    paddingHorizontal: 16,
  },
  card: {
    borderRadius: 12,
    overflow: "hidden",
  },
});
