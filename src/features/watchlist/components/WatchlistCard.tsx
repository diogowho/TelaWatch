import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";
import { useFavoriteEntry, useFavoritesActions } from "@/features/favorites";

import type { WatchStatus, WatchlistEntry } from "../types";

export function WatchlistCard({
  entry,
  onSetStatus,
  onRemove,
  width = 120,
}: {
  entry: WatchlistEntry;
  onSetStatus: (mediaId: string, status: WatchStatus) => void;
  onRemove: (mediaId: string) => void;
  /** Cell width, computed by the grid so 3 cards fit per row */
  width?: number;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { media, status } = entry;
  const watching = status === "watching";
  const favorite = useFavoriteEntry(media.id);
  const { add: addFavorite, remove: removeFavorite } = useFavoritesActions();
  const posterHeight = Math.round((width * 180) / 120);

  return (
    <View style={[styles.card, { width }]}>
      <Pressable
        style={[styles.posterWrap, { width, height: posterHeight }]}
        accessibilityRole="button"
        accessibilityLabel={media.title}
        onPress={() => router.push(`/details/${media.id}`)}
      >
        {media.posterUrl ? (
          // expo-image caches posters on disk, so repeated renders are instant
          <Image
            source={{ uri: media.posterUrl }}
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
                backgroundColor: media.posterColor,
              },
            ]}
          >
            <Text style={styles.posterInitial}>{media.title.charAt(0)}</Text>
          </View>
        )}
        {/* Dark circles keep the icons readable over any poster */}
        <Pressable
          style={styles.favoriteToggle}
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
            tintColor={favorite ? theme.error : "#ffffff"}
          />
        </Pressable>
        <View style={styles.actions}>
          <Pressable
            style={styles.action}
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
              tintColor="#ffffff"
            />
          </Pressable>
          <Pressable
            style={styles.action}
            accessibilityRole="button"
            accessibilityLabel={t("watchlist.remove", { title: media.title })}
            hitSlop={6}
            onPress={() => onRemove(media.id)}
          >
            <SymbolView
              name={{ ios: "xmark.circle.fill", android: "cancel" }}
              size={22}
              tintColor="#ffffff"
            />
          </Pressable>
        </View>
      </Pressable>
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
        {media.title}
      </Text>
      <Text style={[styles.meta, { color: theme.textSecondary }]}>
        {media.year > 0 ? media.year : "—"} · {media.rating.toFixed(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
  },
  posterWrap: {
    borderRadius: 12,
    overflow: "hidden",
  },
  poster: {
    alignItems: "center",
    justifyContent: "center",
  },
  posterInitial: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "700",
  },
  actions: {
    position: "absolute",
    top: 6,
    right: 6,
    gap: 6,
  },
  favoriteToggle: {
    position: "absolute",
    top: 6,
    left: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  action: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
  },
  meta: {
    fontSize: 12,
  },
});
