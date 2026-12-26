import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SegmentedControl } from "@expo/ui/community/segmented-control";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import { useTranslation, type TranslationKey } from "@/i18n";
import { BottomTabInset } from "@/constants/theme";
import { useGridCellWidth } from "@/hooks/use-grid-cell-width";
import { useTheme } from "@/hooks/use-theme";
import { AuthGate } from "@/features/auth";

import { SeeAllCard } from "../components/SeeAllCard";
import { WatchlistCard } from "../components/WatchlistCard";
import { useWatchlistActions } from "../hooks/use-watchlist";
import { useWatchlistStore } from "../store";
import type { WatchStatus, WatchlistTypeFilter } from "../types";

// Reuses the Home filter labels so "All / Movies / TV Shows" reads the same
// everywhere
const TYPE_FILTERS: { key: WatchlistTypeFilter; labelKey: TranslationKey }[] = [
  { key: "all", labelKey: "home.filters.all" },
  { key: "movie", labelKey: "home.filters.movies" },
  { key: "tv", labelKey: "home.filters.tv" },
];

const SECTIONS: { status: WatchStatus; labelKey: TranslationKey }[] = [
  { status: "watching", labelKey: "watchlist.watching" },
  { status: "watched", labelKey: "watchlist.watched" },
];

function WatchlistContent() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const cellWidth = useGridCellWidth(3);
  const [typeFilter, setTypeFilter] = useState<WatchlistTypeFilter>("all");
  const entries = useWatchlistStore((state) => state.entries);
  const status = useWatchlistStore((state) => state.status);
  const error = useWatchlistStore((state) => state.error);
  const writeError = useWatchlistStore((state) => state.writeError);
  const { setStatus, remove, retry, dismissError } = useWatchlistActions();

  const sections = useMemo(() => {
    const filtered = entries.filter(
      (entry) => typeFilter === "all" || entry.media.type === typeFilter,
    );
    return SECTIONS.map((section) => ({
      ...section,
      items: filtered.filter((entry) => entry.status === section.status),
    }));
  }, [entries, typeFilter]);

  const empty = sections.every((section) => section.items.length === 0);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {t("watchlist.title")}
        </Text>
      </View>

      <SegmentedControl
        values={TYPE_FILTERS.map((filter) => t(filter.labelKey))}
        selectedIndex={TYPE_FILTERS.findIndex(
          (filter) => filter.key === typeFilter,
        )}
        onChange={(event) =>
          setTypeFilter(
            TYPE_FILTERS[event.nativeEvent.selectedSegmentIndex]?.key ?? "all",
          )
        }
        tintColor={theme.accent}
        style={styles.filter}
      />

      {/* A rejected write (e.g. Firestore rules not deployed) drops the local
          pending entry, so say so instead of failing silently */}
      {writeError !== null && (
        <View style={[styles.banner, { backgroundColor: theme.error }]}>
          <Text style={styles.bannerText}>
            {t(
              writeError.code === "permission-denied"
                ? "watchlist.errorPermission"
                : "watchlist.errorSave",
            )}
          </Text>
          <Pressable
            onPress={dismissError}
            accessibilityRole="button"
            accessibilityLabel={t("watchlist.dismissError")}
            hitSlop={8}
          >
            <SymbolView
              name={{ ios: "xmark", android: "close" }}
              size={16}
              tintColor="#ffffff"
            />
          </Pressable>
        </View>
      )}

      {status === "loading" && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      )}

      {status === "error" && (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: theme.text }]}>
            {t(
              error?.code === "permission-denied"
                ? "watchlist.errorPermission"
                : "watchlist.error",
            )}
          </Text>
          <Pressable
            onPress={retry}
            style={[styles.retryButton, { backgroundColor: theme.accent }]}
          >
            <Text style={styles.retryText}>{t("common.retry")}</Text>
          </Pressable>
        </View>
      )}

      {status === "ready" && empty && (
        <View style={styles.center}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            {t("watchlist.empty")}
          </Text>
          <Text style={[styles.emptyHint, { color: theme.textSecondary }]}>
            {t("watchlist.emptyHint")}
          </Text>
        </View>
      )}

      {status === "ready" && !empty && (
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            // The native tab bar overlays content, so pad past it
            { paddingBottom: BottomTabInset + insets.bottom + 24 },
          ]}
        >
          {sections.map(
            (section) =>
              section.items.length > 0 && (
                <View key={section.status} style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: theme.text }]}>
                    {t(section.labelKey)}
                  </Text>
                  {/* Up to 5 cards, plus "see all" when the section is full */}
                  <View style={styles.grid}>
                    {section.items.slice(0, 5).map((entry) => (
                      <WatchlistCard
                        key={entry.media.id}
                        entry={entry}
                        onSetStatus={setStatus}
                        onRemove={remove}
                      />
                    ))}
                  </View>
                  {section.items.length >= 5 && (
                    <Pressable
                      style={[
                        styles.seeAllButton,
                        { borderColor: theme.accent },
                      ]}
                      onPress={() =>
                        router.push({
                          pathname: "/watchlist-section",
                          params: { status: section.status },
                        })
                      }
                    >
                      <Text
                        style={[
                          styles.seeAllText,
                          { color: theme.accent },
                        ]}
                      >
                        See all ({section.items.length})
                      </Text>
                      <SymbolView
                        name={{
                          ios: "chevron.right",
                          android: "chevron_right",
                        }}
                        size={16}
                        tintColor={theme.accent}
                      />
                    </Pressable>
                  )}
                </View>
              ),
          )}
        </ScrollView>
      )}
    </View>
  );
}

export function WatchlistScreen() {
  return (
    <AuthGate>
      <WatchlistContent />
    </AuthGate>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 20,
  },
  scroll: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  filter: {
    alignSelf: "stretch",
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bannerText: {
    flex: 1,
    color: "#FFFFFF",
    fontSize: 13,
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
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  emptyHint: {
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 32,
  },
  listContent: {
    gap: 24,
    paddingBottom: 24,
  },
  section: {
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  cards: {
    flexDirection: "column",
    gap: 14,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: "600",
  },
});