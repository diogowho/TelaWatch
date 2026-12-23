import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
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

import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { useGridCellWidth, useGridColumns } from "@/hooks/use-grid-cell-width";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

import { SearchBar } from "@/components/search-bar";
import { CinemaCard } from "../components/CinemaCard";
import { FeaturedCard } from "../components/FeaturedCard";
import { FilterChips } from "../components/FilterChips";
import { MediaCard } from "../components/MediaCard";
import { useHome } from "../hooks/use-home";
import { useNearbyCinemas } from "../hooks/use-nearby-cinemas";
import type { MediaFilter } from "../types";

export function HomeScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MediaFilter>("all");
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
      <View style={styles.innerContainer}>
        <View style={styles.header}>
          <View style={styles.topBar}>
            <Image
              style={styles.logoImage}
              source={require("@/assets/tele.png")}
              contentFit="contain"
              contentPosition="left"
            />
            <Text style={[styles.tagline, { color: theme.accent }]}>
              Find your next story.
            </Text>
          </View>
          <Pressable
            onPress={() => router.push("/notifications")}
            accessibilityRole="button"
            accessibilityLabel={t("home.notifications")}
            hitSlop={8}
            style={({ pressed }) => [
              styles.notificationButton,
              { borderColor: theme.backgroundElement },
              pressed && { opacity: 0.6 },
            ]}
          >
            <SymbolView
              name={{ ios: "bell", android: "notifications" }}
              size={23}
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
              style={({ pressed }) => [
                styles.retryButton,
                { backgroundColor: theme.accent },
                pressed && { opacity: 0.8 },
              ]}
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
                { paddingBottom: BottomTabInset + insets.bottom + 24 },
              ]}
            >
              <View style={styles.screenContainer}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  On the big screen
                </Text>
              </View>
              {cinemas.length > 0 && (
                <View style={styles.nearYouContainer}>
                  <View style={styles.nearYouButton}>
                    <SymbolView
                      name={{
                        ios: "mappin.and.ellipse",
                        android: "location_on",
                      }}
                      size={18}
                      tintColor={theme.textSecondary}
                    />
                    <Text
                      style={[
                        styles.nearYouText,
                        { color: theme.textSecondary },
                      ]}
                      numberOfLines={1}
                    >
                      Near you · {cinemas[0].name}
                    </Text>
                    <SymbolView
                      name={{
                        ios: "chevron.down",
                        android: "keyboard_arrow_down",
                      }}
                      size={16}
                      tintColor={theme.textSecondary}
                    />
                  </View>
                </View>
              )}

              {featuredItem && <FeaturedCard item={featuredItem} />}

              <View style={styles.screenContainer}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {t("home.popularThisWeek")}
                </Text>
              </View>
              <FlatList
                data={items}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => <MediaCard item={item} />}
                contentContainerStyle={styles.carouselContent}
              />

              <View style={styles.screenContainer}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {t("home.cinemas")}
                </Text>
              </View>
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
                    style={({ pressed }) => [
                      styles.retryButton,
                      { backgroundColor: theme.accent },
                      pressed && { opacity: 0.8 },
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
                    style={({ pressed }) => [
                      styles.retryButton,
                      { backgroundColor: theme.accent },
                      pressed && { opacity: 0.8 },
                    ]}
                  >
                    <Text style={styles.retryText}>{t("common.retry")}</Text>
                  </Pressable>
                </View>
              )}
              {cinemasStatus === "ready" &&
                (cinemas.length > 0 ? (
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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
  },
  innerContainer: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    gap: Spacing.three,
  },
  scroll: {
    flex: 1,
  },
  header: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 20,
  },
  topBar: {
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 2,
  },
  logoImage: {
    width: 120,
    height: 28,
  },
  tagline: {
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "left",
  },
  notificationButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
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
    borderRadius: 22,
  },
  retryText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "bold",
  },
  listContent: {
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  carouselContent: {
    gap: 12,
  },
  gridRow: {
    gap: 12,
    marginBottom: 12,
  },
  screenContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 25,
    fontWeight: "bold",
  },
  nearYouContainer: {
    width: "100%",
    alignItems: "flex-start",
    marginTop: -4,
  },
  nearYouButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  nearYouText: {
    fontSize: 13,
  },
  cinemasPrompt: {
    gap: 10,
    alignItems: "flex-start",
  },
  cinemasList: {
    gap: 8,
  },
  cinemasHint: {
    fontSize: 13,
  },
  noResults: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 32,
  },
});
