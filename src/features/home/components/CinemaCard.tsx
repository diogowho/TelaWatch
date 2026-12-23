import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SymbolView } from "expo-symbols";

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
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
    >
      <View style={styles.iconContainer}>
        <SymbolView
          name={{ ios: "ticket.fill", android: "theaters" }}
          size={20}
          tintColor="#0038b8"
        />
      </View>
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {cinema.name}
        </Text>
        <Text style={styles.distance}>
          {t("home.cinemaDistance", { distance })}
        </Text>
      </View>
      <SymbolView
        name={{ ios: "arrow.up.right", android: "directions" }}
        size={18}
        tintColor="#526784"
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
    backgroundColor: "#E8EBF2",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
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
    color: "#002b66",
  },
  distance: {
    fontSize: 14,
    color: "#526784",
  },
});
