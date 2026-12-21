import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";
import type { Cinema } from "@/services/cinemas";

export function CinemaCard({ cinema }: { cinema: Cinema }) {
  const { t, locale } = useTranslation();
  const theme = useTheme();
  const distance = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(cinema.distanceKm),
    [locale, cinema.distanceKm],
  );

  return (
    <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
      <SymbolView
        name={{ ios: "ticket.fill", android: "theaters" }}
        size={22}
        tintColor={theme.accent}
      />
      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
          {cinema.name}
        </Text>
        <Text style={[styles.distance, { color: theme.textSecondary }]}>
          {t("home.cinemaDistance", { distance })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    width: 220,
    borderRadius: 12,
    padding: 12,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
  },
  distance: {
    fontSize: 12,
  },
});
