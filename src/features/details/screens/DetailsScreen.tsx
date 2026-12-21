import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { SymbolView, type SymbolViewProps } from "expo-symbols";
import * as WebBrowser from "expo-web-browser";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation } from "@/i18n";
import { MaxContentWidth } from "@/constants/theme";
import { useContentMaxWidth } from "@/hooks/use-content-max-width";
import { useTheme } from "@/hooks/use-theme";
import { useAuth } from "@/features/auth";
import { useFavoriteEntry, useFavoritesActions } from "@/features/favorites";
import { useWatchlistActions, useWatchlistEntry } from "@/features/watchlist";
import type { WatchProvider } from "@/types/media";

import { CastCard } from "../components/CastCard";
import { useMediaDetails } from "../hooks/use-media-details";

function formatRuntime(minutes: number | null): string | null {
  if (!minutes || minutes <= 0) return null;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return hours > 0 ? `${hours}h ${rest}m` : `${rest}m`;
}

function ActionButton({
  icon,
  active,
  label,
  onPress,
}: {
  icon: SymbolViewProps["name"];
  active: boolean;
  label: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: active }}
      hitSlop={8}
      style={[
        styles.actionButton,
        { backgroundColor: theme.backgroundElement },
      ]}
    >
      <SymbolView
        name={icon}
        size={24}
        tintColor={active ? theme.accent : theme.textSecondary}
      />
    </Pressable>
  );
}

function ProviderRow({
  title,
  providers,
}: {
  title: string;
  providers: WatchProvider[];
}) {
  const theme = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: theme.textSecondary }]}>
        {title}
      </Text>
      <FlatList
        data={providers}
        keyExtractor={(provider) => String(provider.id)}
        horizontal
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={styles.provider}>
            {item.logoUrl ? (
              <Image
                source={{ uri: item.logoUrl }}
                style={styles.providerLogo}
                contentFit="cover"
                transition={150}
              />
            ) : (
              <View
                style={[
                  styles.providerLogo,
                  styles.providerFallback,
                  { backgroundColor: theme.backgroundElement },
                ]}
              >
                <Text
                  style={[
                    styles.providerInitial,
                    { color: theme.textSecondary },
                  ]}
                >
                  {item.name.charAt(0)}
                </Text>
              </View>
            )}
            <Text
              style={[styles.providerName, { color: theme.textSecondary }]}
              numberOfLines={1}
            >
              {item.name}
            </Text>
          </View>
        )}
        contentContainerStyle={styles.carouselContent}
      />
    </View>
  );
}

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
  // Only cap the text column on wide screens, the backdrop always bleeds full width
  const contentMaxWidth = useContentMaxWidth(MaxContentWidth);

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
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
      >
        {status === "loading" && (
          <View style={[styles.center, { paddingTop: insets.top + 200 }]}>
            <ActivityIndicator size="large" color={theme.accent} />
          </View>
        )}

        {status === "error" && (
          <View style={[styles.center, { paddingTop: insets.top + 200 }]}>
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
          <>
            <View style={styles.backdrop}>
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
              <View style={styles.backdropOverlay}>
                <Pressable
                  onPress={() => router.back()}
                  accessibilityRole="button"
                  accessibilityLabel={t("common.cancel")}
                  hitSlop={8}
                  style={styles.back}
                >
                  <SymbolView
                    name={{ ios: "chevron.left", android: "arrow_back" }}
                    size={22}
                    tintColor="#ffffff"
                  />
                </Pressable>
                <Text style={styles.title} numberOfLines={3}>
                  {details.media.title}
                </Text>
                <Text style={styles.backdropMeta}>
                  {[
                    details.media.year > 0 ? details.media.year : null,
                    formatRuntime(details.runtimeMinutes),
                    details.genres.join(" · "),
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
                {details.trailerKey !== null && (
                  <Pressable
                    onPress={openTrailer}
                    accessibilityRole="button"
                    accessibilityLabel={t("details.trailer")}
                    style={styles.trailerButton}
                  >
                    <SymbolView
                      name={{ ios: "play.circle.fill", android: "play_circle" }}
                      size={26}
                      tintColor="#ffffff"
                    />
                    <Text style={styles.trailerText}>
                      {t("details.trailer")}
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>

            <View
              style={[
                styles.body,
                {
                  width: "100%",
                  maxWidth: contentMaxWidth,
                  alignSelf: "center",
                },
              ]}
            >
              {user && (
                <View style={styles.actions}>
                  <ActionButton
                    icon={
                      watchlistEntry?.status === "watched"
                        ? {
                            ios: "checkmark.circle.fill",
                            android: "check_circle",
                          }
                        : {
                            ios: "checkmark.circle",
                            android: "radio_button_unchecked",
                          }
                    }
                    active={watchlistEntry?.status === "watched"}
                    label={
                      watchlistEntry?.status === "watched"
                        ? t("watchlist.markWatching")
                        : t("watchlist.markWatched")
                    }
                    onPress={onWatchedPress}
                  />
                  <ActionButton
                    icon={
                      watchlistEntry
                        ? { ios: "bookmark.fill", android: "bookmark" }
                        : { ios: "bookmark", android: "bookmark_border" }
                    }
                    active={watchlistEntry !== undefined}
                    label={
                      watchlistEntry
                        ? t("watchlist.remove", { title: details.media.title })
                        : t("watchlist.add")
                    }
                    onPress={onWatchlistPress}
                  />
                  <ActionButton
                    icon={
                      favorite
                        ? { ios: "heart.fill", android: "favorite" }
                        : { ios: "heart", android: "favorite_border" }
                    }
                    active={favorite !== undefined}
                    label={
                      favorite
                        ? t("favorites.remove", { title: details.media.title })
                        : t("favorites.add")
                    }
                    onPress={onFavoritePress}
                  />
                </View>
              )}

              <View style={styles.metaRow}>
                <SymbolView
                  name={{ ios: "star.fill", android: "star" }}
                  size={16}
                  tintColor={theme.accent}
                />
                <Text style={[styles.metaText, { color: theme.text }]}>
                  {details.media.rating.toFixed(1)}
                </Text>
                <Text style={[styles.metaText, { color: theme.textSecondary }]}>
                  ({t("details.votes", { count: details.votes })})
                </Text>
                {details.certification !== null && (
                  <View
                    style={[
                      styles.certification,
                      { borderColor: theme.textSecondary },
                    ]}
                  >
                    <Text
                      style={[
                        styles.certificationText,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {details.certification}
                    </Text>
                  </View>
                )}
              </View>

              {details.director !== null && (
                <Text style={[styles.director, { color: theme.textSecondary }]}>
                  {details.media.type === "movie"
                    ? t("details.directedBy", { name: details.director })
                    : t("details.createdBy", { name: details.director })}
                </Text>
              )}

              {details.overview !== "" && (
                <Text style={[styles.overview, { color: theme.text }]}>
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
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    {t("details.whereToWatch")}
                  </Text>
                  {details.streaming.length > 0 && (
                    <ProviderRow
                      title={t("details.streaming")}
                      providers={details.streaming}
                    />
                  )}
                  {details.rentBuy.length > 0 && (
                    <ProviderRow
                      title={t("details.rentBuy")}
                      providers={details.rentBuy}
                    />
                  )}
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  backdrop: {
    aspectRatio: 16 / 10,
    justifyContent: "flex-end",
  },
  backdropOverlay: {
    padding: 16,
    paddingTop: 48,
    gap: 6,
    // dark gradient so the white text stays readable over any backdrop image
    experimental_backgroundImage:
      "linear-gradient(180deg, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.8) 100%)",
  },
  back: {
    position: "absolute",
    top: 12,
    left: 12,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#ffffff",
    fontSize: 26,
    fontWeight: "700",
  },
  backdropMeta: {
    color: "rgba(255,255,255,0.85)",
    fontSize: 13,
  },
  trailerButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    alignSelf: "flex-start",
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  trailerText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
    gap: 16,
  },
  actions: {
    flexDirection: "row",
    gap: 12,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metaText: {
    fontSize: 15,
  },
  certification: {
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    marginLeft: 4,
  },
  certificationText: {
    fontSize: 12,
    fontWeight: "600",
  },
  director: {
    fontSize: 14,
  },
  overview: {
    fontSize: 15,
    lineHeight: 22,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  carouselContent: {
    gap: 12,
  },
  provider: {
    width: 64,
    gap: 4,
    alignItems: "center",
  },
  providerLogo: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
  providerFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  providerInitial: {
    fontSize: 20,
    fontWeight: "700",
  },
  providerName: {
    fontSize: 11,
    textAlign: "center",
  },
});
