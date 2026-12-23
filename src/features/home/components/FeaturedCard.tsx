import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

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
        style={({ pressed }) => [
          styles.backdrop,
          { backgroundColor: media.posterColor },
          pressed && { opacity: 0.9 },
        ]}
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

        <View style={[styles.ratingBadge, { backgroundColor: theme.accent }]}>
          <SymbolView
            name={{ ios: "star.fill", android: "star" }}
            size={14}
            tintColor="#FFFFFF"
          />
          <Text style={styles.ratingBadgeText}>{media.rating.toFixed(1)}</Text>
        </View>

        <View style={styles.backdropOverlay}>
          <Text style={styles.eyebrow}>{t("home.featured")}</Text>
          <Text style={styles.title} numberOfLines={2}>
            {media.title}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {media.year > 0 ? media.year : "—"}
            {media.genre ? ` · ${media.genre}` : ""}
            {cinema && distance !== null
              ? ` · ${cinema.name} · ${t("home.cinemaDistance", { distance })}`
              : ""}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    gap: 8,
  },
  backdrop: {
    width: "100%",
    height: 200,
    borderRadius: 22,
    overflow: "hidden",
    justifyContent: "flex-end",
  },
  ratingBadge: {
    position: "absolute",
    top: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: 15,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  ratingBadgeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },
  backdropOverlay: {
    padding: 16,
    gap: 4,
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
});
