import { SymbolView } from "expo-symbols";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";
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
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.backgroundSelected,
        },
        pressed && { opacity: 0.7 },
      ]}
    >
      <View
        style={[styles.iconContainer, { backgroundColor: theme.background }]}
      >
        <SymbolView
          name={{ ios: "ticket.fill", android: "theaters" }}
          size={20}
          tintColor={theme.accent}
        />
      </View>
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
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: "bold",
  },
  distance: {
    fontSize: 14,
  },
});
