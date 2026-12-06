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
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";

import { FeaturedCard } from "../components/FeaturedCard";
import { FilterChips } from "../components/FilterChips";
import { MediaCard } from "../components/MediaCard";
import { SearchBar } from "../components/SearchBar";
import { useHome } from "../hooks/use-home";
import type { MediaFilter } from "../types";

export function HomeScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<MediaFilter>("all");
  const { featured, items, searching, searchLoading, status, error, retry } =
    useHome(query, filter);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.appName, { color: theme.text }]}>
          {t("app.name")}
        </Text>
        <Pressable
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
              data={items}
              keyExtractor={(item) => item.id}
              numColumns={3}
              columnWrapperStyle={styles.gridRow}
              renderItem={({ item }) => <MediaCard item={item} />}
              contentContainerStyle={styles.listContent}
            />
          ) : (
            <Text style={[styles.noResults, { color: theme.textSecondary }]}>
              {t("home.noResults", { query: query.trim() })}
            </Text>
          )
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          >
            {featured && <FeaturedCard item={featured} />}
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
          </ScrollView>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    gap: 12,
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
  noResults: {
    fontSize: 15,
    textAlign: "center",
    marginTop: 32,
  },
});
