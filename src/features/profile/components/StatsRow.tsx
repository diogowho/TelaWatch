import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTranslation, type TranslationKey } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";

import type { ProfileStats } from "../hooks/use-profile";

export function StatsRow({ stats }: { stats: ProfileStats }) {
  const { t, locale } = useTranslation();
  const theme = useTheme();
  // Compact numbers ("1.2K" instead of "1204")
  const format = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    [locale],
  );

  const items: { labelKey: TranslationKey; value: number }[] = [
    { labelKey: "profile.stats.watched", value: stats.watched },
    { labelKey: "profile.stats.watchlist", value: stats.watchlist },
    { labelKey: "profile.stats.favorites", value: stats.favorites },
  ];

  return (
    <View style={styles.row}>
      {items.map((item) => (
        <View key={item.labelKey} style={styles.stat}>
          <Text style={[styles.value, { color: theme.text }]}>
            {format.format(item.value)}
          </Text>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {t(item.labelKey)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    backgroundColor: "#ECEEF1",
    borderRadius: 40,
    paddingVertical: 17,
    borderWidth: 1,
    borderColor: "#E2E8F8",
    shadowColor: "#1E3A8A",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  value: {
    fontSize: 24,
    fontWeight: "600",
  },
  label: {
    fontSize: 12,
  },
});
