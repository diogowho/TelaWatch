import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/features/auth";
import { useFavoriteEntry, useFavoritesActions } from "@/features/favorites";
import { useWatchlistActions, useWatchlistEntry } from "@/features/watchlist";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

import type { MediaItem } from "../types";

export function MediaCard({
  item,
  width = 140,
}: {
  item: MediaItem;
  width?: number;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();
  const entry = useWatchlistEntry(item.id);
  const { add, remove } = useWatchlistActions();
  const favorite = useFavoriteEntry(item.id);
  const { add: addFavorite, remove: removeFavorite } = useFavoritesActions();
  const posterHeight = Math.round((width * 170) / 140);

  return (
    <View style={[styles.card, { width }]}>
      <Pressable
        style={({ pressed }) => [
          styles.posterWrap,
          { width, height: posterHeight },
          pressed && { opacity: 0.85 },
        ]}
        accessibilityRole="button"
        accessibilityLabel={item.title}
        onPress={() => router.push(`/details/${item.id}`)}
      >
        {item.posterUrl ? (
          <Image
            source={{ uri: item.posterUrl }}
            style={[styles.poster, { width, height: posterHeight }]}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <View
            style={[
              styles.poster,
              {
                width,
                height: posterHeight,
                backgroundColor: item.posterColor,
              },
            ]}
          >
            <Text style={styles.posterInitial}>{item.title.charAt(0)}</Text>
          </View>
        )}

        <View
          style={[styles.ratingBadge, { backgroundColor: theme.background }]}
        >
          <SymbolView
            name={{ ios: "star.fill", android: "star" }}
            size={12}
            tintColor={theme.text}
          />
          <Text style={[styles.ratingText, { color: theme.text }]}>
            {item.rating.toFixed(1)}
          </Text>
        </View>

        {user && (
          <Pressable
            style={styles.favoriteToggle}
            accessibilityRole="button"
            accessibilityLabel={
              favorite
                ? t("favorites.remove", { title: item.title })
                : t("favorites.add")
            }
            hitSlop={8}
            onPress={() =>
              favorite ? void removeFavorite(item.id) : void addFavorite(item)
            }
          >
            <SymbolView
              name={
                favorite
                  ? { ios: "heart.fill", android: "favorite" }
                  : { ios: "heart", android: "favorite_border" }
              }
              size={18}
              tintColor={favorite ? theme.error : "#ffffff"}
            />
          </Pressable>
        )}
        {user && (
          <Pressable
            style={styles.watchlistToggle}
            accessibilityRole="button"
            accessibilityLabel={
              entry
                ? t("watchlist.remove", { title: item.title })
                : t("watchlist.add")
            }
            hitSlop={8}
            onPress={() =>
              entry ? void remove(item.id) : void add(item, "watching")
            }
          >
            <SymbolView
              name={
                entry
                  ? { ios: "checkmark.circle.fill", android: "check_circle" }
                  : { ios: "plus.circle.fill", android: "add_circle" }
              }
              size={22}
              tintColor={entry ? theme.accent : "#ffffff"}
            />
          </Pressable>
        )}
      </Pressable>
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
        {item.title}
      </Text>
      <Text
        style={[styles.meta, { color: theme.textSecondary }]}
        numberOfLines={1}
      >
        {item.year > 0 ? item.year : "—"}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 4,
  },
  posterWrap: {
    borderRadius: 22,
    overflow: "hidden",
  },
  poster: {
    alignItems: "center",
    justifyContent: "center",
  },
  posterInitial: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "bold",
  },
  ratingBadge: {
    position: "absolute",
    bottom: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: "bold",
  },
  watchlistToggle: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteToggle: {
    position: "absolute",
    top: 8,
    left: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 14,
    fontWeight: "bold",
    marginTop: 4,
  },
  meta: {
    fontSize: 12,
  },
});
