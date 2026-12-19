import { useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { BottomTabInset } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { SearchBar } from "@/components/search-bar";
import { AuthGate } from "@/features/auth";

import { WatchlistCard } from "../components/WatchlistCard";
import { useWatchlistActions } from "../hooks/use-watchlist";
import { useWatchlistStore } from "../store";
import type { WatchStatus } from "../types";

function WatchlistSectionContent() {
  const { status: statusParam } = useLocalSearchParams<{ status: string }>();
  const status: WatchStatus =
    statusParam === "watched" ? "watched" : "watching";
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const windowWidth = useWindowDimensions().width;
  const cellWidth = (windowWidth - 32 - 24) / 3; // 3 cards per row
  const [query, setQuery] = useState("");
  const entries = useWatchlistStore((state) => state.entries);
  const storeStatus = useWatchlistStore((state) => state.status);
  const { setStatus, remove } = useWatchlistActions();

  const items = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return entries
      .filter((entry) => entry.status === status)
      .filter(
        (entry) =>
          trimmed === "" || entry.media.title.toLowerCase().includes(trimmed),
      );
  }, [entries, status, query]);

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t("common.cancel")}
          hitSlop={8}
          style={styles.back}
        >
          <SymbolView
            name={{ ios: "chevron.left", android: "arrow_back" }}
            size={20}
            tintColor={theme.accent}
          />
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>
          {t(status === "watched" ? "watchlist.watched" : "watchlist.watching")}
        </Text>
      </View>

      <SearchBar value={query} onChangeText={setQuery} />

      {storeStatus === "loading" && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      )}

      {storeStatus === "ready" && items.length === 0 && (
        <View style={styles.center}>
          <Text style={[styles.empty, { color: theme.textSecondary }]}>
            {query.trim() !== ""
              ? t("home.noResults", { query: query.trim() })
              : t("watchlist.empty")}
          </Text>
        </View>
      )}

      {storeStatus === "ready" && items.length > 0 && (
        <FlatList
          data={items}
          keyExtractor={(entry) => entry.id}
          numColumns={3}
          columnWrapperStyle={styles.gridRow}
          renderItem={({ item }) => (
            <WatchlistCard
              entry={item}
              width={cellWidth}
              onSetStatus={(mediaId, nextStatus) =>
                void setStatus(mediaId, nextStatus)
              }
              onRemove={(mediaId) => void remove(mediaId)}
            />
          )}
          contentContainerStyle={{
            gap: 12,
            paddingBottom: BottomTabInset + insets.bottom + 24,
          }}
        />
      )}
    </View>
  );
}

export function WatchlistSectionScreen() {
  return (
    <AuthGate>
      <WatchlistSectionContent />
    </AuthGate>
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
    gap: 8,
    marginTop: 8,
  },
  back: {
    padding: 8,
    marginLeft: -8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  empty: {
    fontSize: 15,
    textAlign: "center",
  },
  gridRow: {
    gap: 12,
    marginBottom: 12,
  },
});
