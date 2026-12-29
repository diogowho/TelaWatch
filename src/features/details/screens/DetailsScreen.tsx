import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import * as WebBrowser from "expo-web-browser";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MaxContentWidth } from "@/constants/theme";
import { useAuth } from "@/features/auth";
import { useFavoriteEntry, useFavoritesActions } from "@/features/favorites";
import { useWatchlistActions, useWatchlistEntry } from "@/features/watchlist";
import { useContentMaxWidth } from "@/hooks/use-content-max-width";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

import { CastCard } from "../components/CastCard";
import { ProviderCard } from "../components/ProviderCard";
import { formatRuntime, useMediaDetails } from "../hooks/use-media-details";

export function DetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { status, error, details, retry } = useMediaDetails(id);
  const watchlistEntry = useWatchlistEntry(id);
  const favorite = useFavoriteEntry(id);
  const {
    add: addToWatchlist,
    remove: removeFromWatchlist,
    setStatus: setWatchStatus,
  } = useWatchlistActions();
  const { add: addFavorite, remove: removeFavorite } = useFavoritesActions();
  const contentMaxWidth = useContentMaxWidth(MaxContentWidth);

  const isWatched = watchlistEntry?.status === "watched";

  const openTrailer = () => {
    if (!details?.trailerKey) return;
    // In-app browser sheet (SFSafariViewController on iOS, Custom Tab on
    // Android) instead of jumping out to the YouTube app
    void WebBrowser.openBrowserAsync(
      `https://www.youtube.com/watch?v=${details.trailerKey}`,
    );
  };

  const onWatchedPress = () => {
    if (!details) return;
    if (watchlistEntry?.status === "watched") {
      void setWatchStatus(id, "watching");
    } else if (watchlistEntry) {
      void setWatchStatus(id, "watched");
    } else {
      void addToWatchlist(details.media, "watched");
    }
  };

  const onWatchlistPress = () => {
    if (!details) return;
    if (watchlistEntry) {
      void removeFromWatchlist(id);
    } else {
      void addToWatchlist(details.media, "watching");
    }
  };

  const onFavoritePress = () => {
    if (!details) return;
    if (favorite) {
      void removeFavorite(id);
    } else {
      void addFavorite(details.media);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + 8,
            borderBottomColor: theme.backgroundElement,
          },
        ]}
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t("common.cancel")}
          hitSlop={10}
          style={styles.headerBack}
        >
          <SymbolView
            name={{ ios: "chevron.left", android: "arrow_back" }}
            size={22}
            tintColor={theme.text}
          />
        </Pressable>
        <Text style={[styles.headerTitle, { color: theme.text }]}>
          {t("details.titleDetails")}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 28 }}
      >
        {status === "loading" && (
          <View style={[styles.center, { paddingTop: 180 }]}>
            <ActivityIndicator size="large" color={theme.accent} />
          </View>
        )}

        {status === "error" && (
          <View style={[styles.center, { paddingTop: 180 }]}>
            <Text style={[styles.errorText, { color: theme.text }]}>
              {error?.kind === "config"
                ? t("home.errorApiKey")
                : error?.status === 401
                  ? t("home.errorUnauthorized")
                  : t("details.error")}
            </Text>
            <Pressable
              onPress={retry}
              style={[styles.retryButton, { backgroundColor: theme.accent }]}
            >
              <Text style={styles.retryText}>{t("common.retry")}</Text>
            </Pressable>
          </View>
        )}

        {status === "ready" && details && (
          <View
            style={[
              styles.content,
              {
                width: "100%",
                maxWidth: contentMaxWidth,
                alignSelf: "center",
              },
            ]}
          >
            <View style={styles.backdropCard}>
              {details.media.backdropUrl ? (
                <Image
                  source={{ uri: details.media.backdropUrl }}
                  style={StyleSheet.absoluteFill}
                  contentFit="cover"
                  transition={200}
                />
              ) : (
                <View
                  style={[
                    StyleSheet.absoluteFill,
                    { backgroundColor: details.media.posterColor },
                  ]}
                />
              )}
              {details.trailerKey !== null && (
                <Pressable
                  onPress={openTrailer}
                  accessibilityRole="button"
                  accessibilityLabel={t("details.trailer")}
                  style={styles.trailerButton}
                >
                  <SymbolView
                    name={{ ios: "play.circle.fill", android: "play_circle" }}
                    size={22}
                    tintColor="#ffffff"
                  />
                  <Text style={styles.trailerText}>{t("details.trailer")}</Text>
                </Pressable>
              )}
            </View>

            <View style={styles.titleRow}>
              <Text
                style={[styles.title, { color: theme.text }]}
                numberOfLines={2}
              >
                {details.media.title}
              </Text>
              {user && (
                <Pressable
                  onPress={onFavoritePress}
                  accessibilityRole="button"
                  accessibilityLabel={
                    favorite
                      ? t("favorites.remove", { title: details.media.title })
                      : t("favorites.add")
                  }
                  accessibilityState={{ selected: favorite !== undefined }}
                  hitSlop={10}
                  style={[
                    styles.favoriteButton,
                    { backgroundColor: theme.backgroundElement },
                  ]}
                >
                  <SymbolView
                    name={
                      favorite
                        ? { ios: "heart.fill", android: "favorite" }
                        : { ios: "heart", android: "favorite_border" }
                    }
                    size={22}
                    tintColor={favorite ? theme.accent : theme.textSecondary}
                  />
                </Pressable>
              )}
            </View>

            <Text style={[styles.metaLine, { color: theme.textSecondary }]}>
              {[
                details.media.year > 0 ? details.media.year : null,
                details.genres.join(" / "),
                formatRuntime(details.runtimeMinutes),
                details.certification,
              ]
                .filter(Boolean)
                .join(" · ")}
            </Text>

            <View style={styles.ratingRow}>
              <SymbolView
                name={{ ios: "star", android: "star_border" }}
                size={15}
                tintColor={theme.accent}
              />
              <Text style={[styles.ratingValue, { color: theme.text }]}>
                {details.media.rating.toFixed(1)}
              </Text>
              <Text style={[styles.ratingMeta, { color: theme.textSecondary }]}>
                TMDB
                {details.director
                  ? ` · ${
                      details.media.type === "movie"
                        ? t("details.directedBy", { name: details.director })
                        : t("details.createdBy", { name: details.director })
                    }`
                  : ""}
              </Text>
            </View>

            {details.overview !== "" && (
              <Text style={[styles.overview, { color: theme.textSecondary }]}>
                {details.overview}
              </Text>
            )}

            {details.cast.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {t("details.cast")}
                </Text>
                <FlatList
                  data={details.cast}
                  keyExtractor={(member) => String(member.id)}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => <CastCard member={item} />}
                  contentContainerStyle={styles.carouselContent}
                />
              </View>
            )}

            {(details.streaming.length > 0 || details.rentBuy.length > 0) && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    {t("details.whereToWatch")}
                  </Text>
                </View>

                <FlatList
                  data={[
                    ...details.streaming.map((p) => ({
                      provider: p,
                      subtitle: t("details.streaming"),
                    })),
                    ...details.rentBuy.map((p) => ({
                      provider: p,
                      subtitle: t("details.rentBuy"),
                    })),
                  ]}
                  keyExtractor={(item, index) =>
                    `${item.subtitle}-${String(item.provider.id)}-${index}`
                  }
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => (
                    <ProviderCard
                      provider={item.provider}
                      subtitle={item.subtitle}
                    />
                  )}
                  contentContainerStyle={styles.carouselContent}
                />
              </View>
            )}

            {user && (
              <View style={styles.bottomActions}>
                <Pressable
                  onPress={onWatchlistPress}
                  accessibilityRole="button"
                  accessibilityLabel={
                    watchlistEntry
                      ? t("watchlist.remove", { title: details.media.title })
                      : t("watchlist.add")
                  }
                  accessibilityState={{
                    selected: watchlistEntry !== undefined,
                  }}
                  style={[
                    styles.primaryButton,
                    { backgroundColor: theme.accent },
                  ]}
                >
                  <SymbolView
                    name={
                      watchlistEntry
                        ? { ios: "bookmark.fill", android: "bookmark" }
                        : { ios: "bookmark", android: "bookmark_border" }
                    }
                    size={18}
                    tintColor="#ffffff"
                  />
                  <Text style={styles.primaryButtonText}>
                    {watchlistEntry
                      ? t("watchlist.remove", { title: details.media.title })
                      : t("watchlist.add")}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={onWatchedPress}
                  accessibilityRole="button"
                  accessibilityLabel={
                    isWatched
                      ? t("watchlist.markWatching")
                      : t("watchlist.markWatched")
                  }
                  accessibilityState={{ selected: isWatched }}
                  style={[
                    styles.secondaryButton,
                    { backgroundColor: theme.backgroundElement },
                  ]}
                >
                  <SymbolView
                    name={
                      isWatched
                        ? {
                            ios: "checkmark.circle.fill",
                            android: "check_circle",
                          }
                        : {
                            ios: "checkmark.circle",
                            android: "add_circle",
                          }
                    }
                    size={18}
                    tintColor={isWatched ? theme.accent : theme.textSecondary}
                  />
                  <Text
                    style={[
                      styles.secondaryButtonText,
                      { color: isWatched ? theme.accent : theme.text },
                    ]}
                  >
                    {isWatched
                      ? t("watchlist.markWatching")
                      : t("watchlist.markWatched")}
                  </Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerBack: {
    width: 32,
    height: 32,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  headerSpacer: {
    width: 32,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  errorText: {
    fontSize: 15,
    textAlign: "center",
    paddingHorizontal: 24,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  retryText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 14,
  },
  backdropCard: {
    aspectRatio: 16 / 9.5,
    borderRadius: 20,
    overflow: "hidden",
    justifyContent: "flex-end",
    padding: 12,
  },
  trailerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  trailerText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 4,
  },
  title: {
    flex: 1,
    fontSize: 28,
    fontWeight: "800",
  },
  favoriteButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  metaLine: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: -6,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: "700",
  },
  ratingMeta: {
    fontSize: 13,
  },
  overview: {
    fontSize: 14,
    lineHeight: 20,
  },
  section: {
    gap: 10,
    marginTop: 6,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  sectionAction: {
    fontSize: 13,
    fontWeight: "600",
  },
  carouselContent: {
    gap: 12,
  },
  bottomActions: {
    marginTop: 8,
    gap: 10,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: 14,
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: 50,
    borderRadius: 14,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: "700",
  },
});
