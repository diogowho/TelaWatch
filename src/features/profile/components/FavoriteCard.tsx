import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";
import type { MediaItem } from "@/types/media";

// Poster card for the favorites row. In edit mode a remove badge sits on
// the top-right corner of the poster
export function FavoriteCard({
  item,
  editing,
  onRemove,
}: {
  item: MediaItem;
  editing: boolean;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <View style={styles.card}>
      <View style={styles.poster}>
        {item.posterUrl ? (
          // expo-image caches posters on disk, so repeated renders are instant
          <Image
            source={{ uri: item.posterUrl }}
            style={styles.posterImage}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <View
            style={[
              styles.posterImage,
              styles.posterFallback,
              { backgroundColor: item.posterColor },
            ]}
          >
            <Text style={styles.posterInitial}>{item.title.charAt(0)}</Text>
          </View>
        )}
        {editing && (
          <Pressable
            onPress={onRemove}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t("profile.removeFavorite", {
              title: item.title,
            })}
            style={[styles.remove, { backgroundColor: theme.error }]}
          >
            <SymbolView
              name={{ ios: "xmark", android: "close" }}
              size={12}
              tintColor="#ffffff"
            />
          </Pressable>
        )}
      </View>
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
        {item.title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    gap: 6,
  },
  poster: {
    borderRadius: 12,
    overflow: "hidden",
    aspectRatio: 2 / 3,
  },
  posterImage: {
    width: "100%",
    height: "100%",
  },
  posterFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  posterInitial: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "700",
  },
  remove: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
  },
});
