import { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";

import type { FeaturedItem } from "../types";

export function FeaturedCard({ item }: { item: FeaturedItem }) {
  const { t, locale } = useTranslation();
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
      </Pressable>

      <View style={styles.movieInfo}>
        <View style={styles.movieTextContainer}>
          <Text style={styles.title} numberOfLines={2}>
            {media.title}
          </Text>
          <Text style={styles.meta}>
            {media.year > 0 ? media.year : "—"}
            {media.genre ? ` · ${media.genre}` : ""}
            {cinema && distance !== null
              ? ` · ${cinema.name} · ${t("home.cinemaDistance", { distance })}`
              : ""}
          </Text>
        </View>

        <View style={styles.ratingBadge}>
          <SymbolView
            name={{ ios: "star.fill", android: "star" }}
            size={14}
            tintColor="#FFFFFF"
          />
          <Text style={styles.ratingBadgeText}>{media.rating.toFixed(1)}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: "100%",
    gap: 10,
  },
  backdrop: {
    width: "100%",
    height: 200,
    borderRadius: 22,
    overflow: "hidden",
  },
  movieInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  movieTextContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: "#002b66",
    fontSize: 18,
    fontWeight: "bold",
  },
  meta: {
    color: "#526784",
    fontSize: 13,
  },
  ratingBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#0038b8",
    borderRadius: 15,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  ratingBadgeText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "bold",
  },
});
