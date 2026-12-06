import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import { useTheme } from "@/hooks/use-theme";

import type { MediaItem } from "../types";

export function MediaCard({ item }: { item: MediaItem }) {
  const theme = useTheme();

  return (
    <View style={styles.card}>
      {item.posterUrl ? (
        // expo-image caches posters on disk, so repeated renders are instant
        <Image
          source={{ uri: item.posterUrl }}
          style={styles.poster}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View style={[styles.poster, { backgroundColor: item.posterColor }]}>
          <Text style={styles.posterInitial}>{item.title.charAt(0)}</Text>
        </View>
      )}
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
        {item.title}
      </Text>
      <Text style={[styles.meta, { color: theme.textSecondary }]}>
        {item.year > 0 ? item.year : "—"} · {item.rating.toFixed(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 120,
    gap: 6,
  },
  poster: {
    width: 120,
    height: 180,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  posterInitial: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "700",
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
  },
  meta: {
    fontSize: 12,
  },
});
