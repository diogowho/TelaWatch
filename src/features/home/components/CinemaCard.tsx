import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";
import type { Cinema } from "@/services/cinemas";
import { openDirections, type MapPoint } from "@/utils/maps";

export function CinemaCard({
  cinema,
  origin,
}: {
  cinema: Cinema;
  origin?: MapPoint;
}) {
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
    <Pressable
      onPress={() =>
        void openDirections(
          {
            latitude: cinema.latitude,
            longitude: cinema.longitude,
            label: cinema.name,
          },
          origin,
        )
      }
      accessibilityRole="button"
      accessibilityLabel={t("home.openDirections", { name: cinema.name })}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: theme.backgroundElement },
        pressed && { backgroundColor: theme.backgroundSelected },
      ]}
    >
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
      <SymbolView
        name={{ ios: "arrow.up.right", android: "directions" }}
        size={18}
        tintColor={theme.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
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
