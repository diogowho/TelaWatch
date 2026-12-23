import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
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
import { useTheme } from "@/hooks/use-theme";
import { AuthGate } from "@/features/auth";

import { ScheduleCard } from "../components/ScheduleCard";
import { useScheduleData, todayString } from "../hooks/use-schedule-data";
import { useScheduleActions } from "../hooks/use-schedule";
import { useScheduleStore } from "../store";
import type { ScheduleFilter } from "../types";

// Reuses the Home filter labels so "All / Movies / TV Shows" reads the same
// everywhere
const TYPE_FILTERS: { key: ScheduleFilter; labelKey: TranslationKey }[] = [
  { key: "all", labelKey: "home.filters.all" },
  { key: "movie", labelKey: "home.filters.movies" },
  { key: "tv", labelKey: "home.filters.tv" },
];

function ScheduleContent() {
  const { t, locale } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<ScheduleFilter>("all");
  const { status, error, retry, moviesByDate, tv } = useScheduleData();
  const reminders = useScheduleStore((state) => state.reminders);
  const writeError = useScheduleStore((state) => state.writeError);
  const hint = useScheduleStore((state) => state.hint);
  const { add, remove, dismissError } = useScheduleActions();
  const notice = writeError ?? hint;

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    [locale],
  );

  const dateLabel = (date: string) =>
    date === todayString()
      ? t("schedule.today")
      : dateFormatter.format(new Date(`${date}T00:00:00`));

  const visibleReminders = useMemo(
    () =>
      reminders.filter(
        (reminder) => filter === "all" || reminder.media.type === filter,
      ),
    [reminders, filter],
  );
  const showMovies = filter === "all" || filter === "movie";
  const showTv = filter === "all" || filter === "tv";
  const empty =
    visibleReminders.length === 0 &&
    (!showMovies || moviesByDate.length === 0) &&
    (!showTv || tv.length === 0);

  const renderCard = (item: (typeof moviesByDate)[number]["items"][number]) => (
    <ScheduleCard
      item={item}
      dateLabel={item.releaseDate ? dateLabel(item.releaseDate) : undefined}
      onToggleReminder={(reminded) =>
        reminded ? void remove(item.id) : void add(item, item.releaseDate)
      }
    />
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {t("schedule.title")}
        </Text>
      </View>

      <SegmentedControl
        values={TYPE_FILTERS.map((typeFilter) => t(typeFilter.labelKey))}
        selectedIndex={TYPE_FILTERS.findIndex(
          (typeFilter) => typeFilter.key === filter,
        )}
        onChange={(event) =>
          setFilter(
            TYPE_FILTERS[event.nativeEvent.selectedSegmentIndex]?.key ?? "all",
          )
        }
        tintColor={theme.accent}
        style={styles.filter}
      />

      {/* A rejected reminder write (e.g. Firestore rules not deployed) drops
          the local pending entry, so say so instead of failing silently.
          A denied notification permission gets the same banner treatment */}
      {notice !== null && (
        <View style={[styles.banner, { backgroundColor: theme.error }]}>
          <Text style={styles.bannerText}>
            {t(
              notice.code === "permission-denied"
                ? "schedule.errorPermission"
                : notice.code === "notifications-denied"
                  ? "schedule.notificationsOff"
                  : "schedule.errorSave",
            )}
          </Text>
          <Pressable
            onPress={dismissError}
            accessibilityRole="button"
            accessibilityLabel={t("schedule.dismissError")}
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
            {error?.kind === "config"
              ? t("home.errorApiKey")
              : error?.status === 401
                ? t("home.errorUnauthorized")
                : t("schedule.error")}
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
            {t("schedule.empty")}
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
          {visibleReminders.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {t("schedule.reminders")}
              </Text>
              <FlatList
                data={visibleReminders}
                keyExtractor={(reminder) => reminder.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <ScheduleCard
                    item={item.media}
                    dateLabel={item.date ? dateLabel(item.date) : undefined}
                    onToggleReminder={() => void remove(item.id)}
                  />
                )}
                contentContainerStyle={styles.carouselContent}
              />
            </View>
          )}

          {showMovies &&
            moviesByDate.map((group) => (
              <View key={group.date} style={styles.section}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {dateLabel(group.date)}
                </Text>
                <FlatList
                  data={group.items}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  renderItem={({ item }) => renderCard(item)}
                  contentContainerStyle={styles.carouselContent}
                />
              </View>
            ))}

          {showTv && tv.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: theme.text }]}>
                {t("schedule.onTheAir")}
              </Text>
              <FlatList
                data={tv}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => renderCard(item)}
                contentContainerStyle={styles.carouselContent}
              />
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

export function ScheduleScreen() {
  return (
    <AuthGate>
      <ScheduleContent />
    </AuthGate>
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
    color: "#ffffff",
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
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
  },
  listContent: {
    gap: 20,
    paddingBottom: 24,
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
});
