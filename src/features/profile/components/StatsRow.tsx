import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { useTranslation, type TranslationKey } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";

import type { ProfileStats } from "../data/profile";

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
    { labelKey: "profile.stats.following", value: stats.following },
    { labelKey: "profile.stats.followers", value: stats.followers },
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
  },
  stat: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  value: {
    fontSize: 17,
    fontWeight: "700",
  },
  label: {
    fontSize: 12,
  },
});
