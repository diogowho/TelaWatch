import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";
import { useFavoriteEntry, useFavoritesActions } from "@/features/favorites";

import type {WatchlistCardProps } from "../types";

export function WatchlistCard({
  entry,
  onSetStatus,
  onRemove,
  width = "100%",
}: WatchlistCardProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { media, status } = entry;
  const watching = status === "watching";
  const favorite = useFavoriteEntry(media.id);
  const { add: addFavorite, remove: removeFavorite } = useFavoritesActions();

  return (
    <View style={[styles.card,{width,backgroundColor: theme.background}]}>
        <Pressable
          style={styles.posterWrap}
          accessibilityRole="button"
          accessibilityLabel={media.title}
          onPress={() => router.push(`/details/${media.id}`)}
        >
          {media.posterUrl ? (
            // expo-image caches posters on disk, so repeated renders are instant
            <Image
              source={{ uri: media.posterUrl }}
              style={styles.poster}
              contentFit="cover"
              transition={150}
            />
          ) :  (
              <View
                  style={[
                     styles.poster,
                     {
                      backgroundColor: media.posterColor,
                     },
                  ]}
              >
                  <Text style={styles.posterInitial}>{media.title.charAt(0)}</Text>
                </View>
              )}
        </Pressable>

      <View style={styles.content}>
        <Pressable
          style={styles.info}
          onPress={() => router.push(`/details/${media.id}`)}
        >
          <Text
            style={[styles.title, { color: theme.text }]}
            numberOfLines={2}
          >
            {media.title}
          </Text>

          <Text style={[styles.meta, { color: theme.textSecondary }]}>
            {media.year > 0 ? media.year : "—"} ·{" "}
            {media.rating.toFixed(1)}
          </Text>

          <Text style={[styles.status, { color: theme.textSecondary }]}>
            {t(`watchlist.${status}`)}
          </Text>
        </Pressable>

        <View style={styles.actions}>
          <Pressable
            style={styles.actionButton}
            accessibilityRole="button"
            accessibilityLabel={
              favorite
                ? t("favorites.remove", { title: media.title })
                : t("favorites.add")
            }
            hitSlop={6}
            onPress={() =>
              favorite ? void removeFavorite(media.id) : void addFavorite(media)
            }
          >
            <SymbolView
              name={
                favorite
                  ? { ios: "heart.fill", android: "favorite" }
                  : { ios: "heart", android: "favorite_border" }
              }
              size={22}
              tintColor={favorite ? theme.error :  theme.textSecondary}
            />
          </Pressable>

          <Pressable
            style={styles.actionButton}
            accessibilityRole="button"
            accessibilityLabel={
              watching
                ? t("watchlist.markWatched")
                : t("watchlist.markWatching")
            }
            hitSlop={6}
            onPress={() =>
              onSetStatus(media.id, watching ? "watched" : "watching")
            }
          >
            <SymbolView
              name={
                watching
                  ? { ios: "checkmark.circle.fill", android: "check_circle" }
                  : { ios: "arrow.uturn.backward.circle.fill", android: "undo" }
              }
              size={22}
              tintColor="#32a852"
            />
          </Pressable>
          <Pressable
            style={styles.actionButton}
            accessibilityRole="button"
            accessibilityLabel={t("watchlist.remove", { title: media.title })}
            hitSlop={6}
            onPress={() => onRemove(media.id)}
          >
            <SymbolView
              name={{ ios: "trash", android: "delete" }}
              size={22}
              tintColor={theme.error}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 11,
    borderRadius: 16,
    gap: 6,
    minHeight: 100,
  },
  posterWrap: {
    width: 64,
    height: 92,
    borderRadius: 12,
    overflow: "hidden",
  },
  poster: {
    width: "100%",
    height: "100%",
  },
  posterInitial: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "700",
  },
  content: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    minWidth: 0,
  },
  info: {
    flex: 1,
    justifyContent: "center",
    gap: 5,
    minWidth: 0,
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
  },
  meta: {
    fontSize: 12,
  },
  status: {
    fontSize: 12,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  actionButton: {
    padding: 4,
  },
});
