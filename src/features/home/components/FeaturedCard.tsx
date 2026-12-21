import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";

import type { FeaturedItem } from "../types";

export function FeaturedCard({ item }: { item: FeaturedItem }) {
  const { t, locale } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { media, cinema } = item;
  const distance = useMemo(
    () =>
      cinema
        ? new Intl.NumberFormat(locale, {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          }).format(cinema.distanceKm)
        : null,
    [locale, cinema],
  );

  return (
    <View style={styles.card}>
      <Pressable
        style={[styles.backdrop, { backgroundColor: media.posterColor }]}
        accessibilityRole="button"
        accessibilityLabel={media.title}
        onPress={() => router.push(`/details/${media.id}`)}
      >
        {media.backdropUrl && (
          <Image
            source={{ uri: media.backdropUrl }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
          />
        )}
        <View style={styles.backdropOverlay}>
          <Text style={styles.eyebrow}>{t("home.featured")}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {media.title}
          </Text>
          <Text style={styles.meta}>
            {media.year > 0 ? media.year : "—"}
            {media.genre ? ` · ${media.genre}` : ""} · {media.rating.toFixed(1)}
          </Text>
        </View>
      </Pressable>
      {cinema && distance !== null && (
        <View style={styles.cinemaRow}>
          <SymbolView
            name={{ ios: "mappin.and.ellipse", android: "location_on" }}
            size={16}
            tintColor={theme.accent}
          />
          <Text style={[styles.cinemaText, { color: theme.textSecondary }]}>
            {cinema.name} · {t("home.cinemaDistance", { distance })}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 8,
  },
  backdrop: {
    aspectRatio: 16 / 9,
    borderRadius: 16,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  backdropOverlay: {
    padding: 16,
    gap: 4,
    // dark gradient so the white text stays readable over any backdrop image
    experimental_backgroundImage:
      "linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.75) 100%)",
  },
  eyebrow: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
  },
  title: {
    color: "#ffffff",
    fontSize: 22,
    fontWeight: "700",
  },
  meta: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
  },
  cinemaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cinemaText: {
    fontSize: 13,
  },
});
