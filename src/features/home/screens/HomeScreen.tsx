import { useState } from "react";
import { useRouter } from "expo-router";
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
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { BottomTabInset } from "@/constants/theme";
import { useGridCellWidth, useGridColumns } from "@/hooks/use-grid-cell-width";
import { useTheme } from "@/hooks/use-theme";

import { CinemaCard } from "../components/CinemaCard";
import { FeaturedCard } from "../components/FeaturedCard";
import { SixSevenOverlay } from "../components/SixSevenOverlay";
import { FilterChips } from "../components/FilterChips";
import { MediaCard } from "../components/MediaCard";
import { SearchBar } from "@/components/search-bar";
import { useHome } from "../hooks/use-home";
import { useNearbyCinemas } from "../hooks/use-nearby-cinemas";
import { useShake67 } from "../hooks/use-shake-67";
import type { MediaFilter } from "../types";

export function HomeScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MediaFilter>("all");
  // Search grid: more columns on wide screens (tablets, landscape) 👌
  const columns = useGridColumns();
  const cellWidth = useGridCellWidth(columns);
  const { featured, items, searching, searchLoading, status, error, retry } =
    useHome(query, filter);
  const {
    status: cinemasStatus,
    cinemas,
    position,
    errorReason,
    enable,
    retry: retryCinemas,
  } = useNearbyCinemas();
  const { show67, showNow } = useShake67();
  const featuredItem = featured
    ? { media: featured, cinema: cinemas.length > 0 ? cinemas[0] : null }
    : null;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <Pressable
          onLongPress={__DEV__ ? showNow : undefined}
          delayLongPress={400}
        >
          <Text style={[styles.appName, { color: theme.text }]}>
            {t("app.name")}
          </Text>
        </Pressable>
        <Pressable
          onPress={() => router.push("/notifications")}
          accessibilityRole="button"
          accessibilityLabel={t("home.notifications")}
          hitSlop={8}
        >
          <SymbolView
            name={{ ios: "bell", android: "notifications" }}
            size={24}
            tintColor={theme.text}
          />
        </Pressable>
      </View>

      <SearchBar value={query} onChangeText={setQuery} />
      <FilterChips active={filter} onChange={setFilter} />

      {status === "loading" && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      )}

      {status === "error" && (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: theme.text }]}>
            {error?.kind === "config"
              ? t("home.errorApiKey")
              : error?.status === 401
                ? t("home.errorUnauthorized")
                : t("home.error")}
          </Text>
          <Pressable
            onPress={retry}
            style={[styles.retryButton, { backgroundColor: theme.accent }]}
          >
            <Text style={styles.retryText}>{t("common.retry")}</Text>
          </Pressable>
        </View>
      )}

      {status === "ready" &&
        (searching ? (
          searchLoading ? (
            <View style={styles.center}>
              <ActivityIndicator color={theme.accent} />
            </View>
          ) : items.length > 0 ? (
            <FlatList
              style={styles.scroll}
              data={items}
              keyExtractor={(item) => item.id}
              numColumns={columns}
              columnWrapperStyle={styles.gridRow}
              renderItem={({ item }) => (
                <MediaCard item={item} width={cellWidth} />
              )}
              contentContainerStyle={[
                styles.listContent,
                // The native tab bar overlays content, so pad past it
                { paddingBottom: BottomTabInset + insets.bottom + 24 },
              ]}
            />
          ) : (
            <Text style={[styles.noResults, { color: theme.textSecondary }]}>
              {t("home.noResults", { query: query.trim() })}
            </Text>
          )
        ) : (
          <ScrollView
            style={styles.scroll}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              // The native tab bar overlays content, so pad past it
              { paddingBottom: BottomTabInset + insets.bottom + 24 },
            ]}
          >
            {featuredItem && <FeaturedCard item={featuredItem} />}
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {t("home.popularThisWeek")}
            </Text>
            <FlatList
              data={items}
              keyExtractor={(item) => item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              renderItem={({ item }) => <MediaCard item={item} />}
              contentContainerStyle={styles.carouselContent}
            />
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              {t("home.cinemas")}
            </Text>
            {cinemasStatus === "prompt" && (
              <View style={styles.cinemasPrompt}>
                <Text
                  style={[styles.cinemasHint, { color: theme.textSecondary }]}
                >
                  {t("home.locationHint")}
                </Text>
                <Pressable
                  onPress={() => void enable()}
                  accessibilityRole="button"
                  accessibilityLabel={t("home.enableLocation")}
                  style={[
                    styles.retryButton,
                    { backgroundColor: theme.accent },
                  ]}
                >
                  <Text style={styles.retryText}>
                    {t("home.enableLocation")}
                  </Text>
                </Pressable>
              </View>
            )}
            {cinemasStatus === "loading" && (
              <ActivityIndicator color={theme.accent} />
            )}
            {cinemasStatus === "error" && (
              <View style={styles.cinemasPrompt}>
                <Text
                  style={[styles.cinemasHint, { color: theme.textSecondary }]}
                >
                  {t(
                    errorReason === "location"
                      ? "home.locationError"
                      : "home.cinemasError",
                  )}
                </Text>
                <Pressable
                  onPress={() => void retryCinemas()}
                  accessibilityRole="button"
                  accessibilityLabel={t("common.retry")}
                  style={[
                    styles.retryButton,
                    { backgroundColor: theme.accent },
                  ]}
                >
                  <Text style={styles.retryText}>{t("common.retry")}</Text>
                </Pressable>
              </View>
            )}
            {cinemasStatus === "ready" &&
              (cinemas.length > 0 ? (
                // Small bounded list, so plain rows instead of a nested
                // FlatList inside the page ScrollView
                <View style={styles.cinemasList}>
                  {cinemas.map((cinema) => (
                    <CinemaCard
                      key={cinema.id}
                      cinema={cinema}
                      origin={position ?? undefined}
                    />
                  ))}
                </View>
              ) : (
                <Text
                  style={[styles.cinemasHint, { color: theme.textSecondary }]}
                >
                  {t("home.noCinemas")}
                </Text>
              ))}
          </ScrollView>
        ))}

      {show67 && <SixSevenOverlay />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    gap: 12,
  },
  // Bound the list frame to the space left by the header, so it scrolls
  scroll: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  appName: {
    fontSize: 28,
    fontWeight: "700",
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
  listContent: {
    gap: 12,
    paddingBottom: 24,
  },
  carouselContent: {
    gap: 12,
  },
  gridRow: {
    gap: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 12,
  },
  cinemasPrompt: {
    gap: 10,
    alignItems: "flex-start",
  },
  cinemasList: {
    gap: 8,
  },
  cinemasHint: {
    fontSize: 14,
  },
  noResults: {
    fontSize: 15,
    textAlign: "center",
    marginTop: 32,
  },
});
