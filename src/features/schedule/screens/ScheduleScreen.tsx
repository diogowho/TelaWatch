import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomTabInset, MaxContentWidth } from "@/constants/theme";
import { AuthGate } from "@/features/auth";
import { useContentMaxWidth } from "@/hooks/use-content-max-width";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

import { ScheduleCard } from "../components/ScheduleCard";
import { useScheduleActions } from "../hooks/use-schedule";
import { toIsoDate, useScheduleCalendar } from "../hooks/use-schedule-calendar";
import { todayString, useScheduleData } from "../hooks/use-schedule-data";
import { useScheduleStore } from "../store";

function CardSeparator() {
  return <View style={styles.cardSeparator} />;
}

function ScheduleContent() {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const contentMaxWidth = useContentMaxWidth(MaxContentWidth);

  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  const {
    baseDate,
    selectedDate,
    setSelectedDate,
    weekDays,
    monthOptions,
    monthLabel,
    formatHeaderDate,
    changeWeek,
    selectDate,
  } = useScheduleCalendar();

  const { status, error, retry, moviesByDate, tv } = useScheduleData();
  const reminders = useScheduleStore((state) => state.reminders);
  const writeError = useScheduleStore((state) => state.writeError);
  const hint = useScheduleStore((state) => state.hint);
  const { add, remove, dismissError } = useScheduleActions();
  const notice = writeError ?? hint;

  const handleSelectMonth = (date: Date) => {
    setMonthPickerOpen(false);
    const prefix = toIsoDate(date).slice(0, 7);
    // Land on the first day of the month that has something planned, so
    // picking a month never drops you on an empty day
    const eventDates = [
      ...moviesByDate.map((group) => group.date),
      ...reminders.map((reminder) => reminder.date ?? todayString()),
    ]
      .filter((iso) => iso.startsWith(prefix))
      .sort();
    selectDate(eventDates[0] ?? toIsoDate(date));
  };

  const dayReminders = useMemo(
    () => reminders.filter((r) => (r.date ?? todayString()) === selectedDate),
    [reminders, selectedDate],
  );

  const dayMovies = useMemo(() => {
    const group = moviesByDate.find((g) => g.date === selectedDate);
    return group ? group.items : [];
  }, [moviesByDate, selectedDate]);

  const dayListItems = useMemo(
    () => [
      ...dayReminders.map((reminder) => ({
        kind: "reminder" as const,
        key: `rem-${reminder.id}`,
        reminder,
      })),
      ...dayMovies.map((item) => ({
        kind: "movie" as const,
        key: String(item.id),
        item,
      })),
    ],
    [dayReminders, dayMovies],
  );

  // On-the-air shows have no single release date, so they get their own rail
  // instead of being squeezed into the day list
  const tvSection =
    status === "ready" && tv.length > 0 ? (
      <View style={styles.tvSection}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>
          {t("schedule.onTheAir")}
        </Text>
        <FlatList
          horizontal
          data={tv}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.tvCardWrap}>
              <ScheduleCard
                item={item}
                onToggleReminder={(reminded) =>
                  reminded
                    ? void remove(item.id)
                    : void add(item, item.releaseDate)
                }
              />
            </View>
          )}
          contentContainerStyle={styles.tvCarousel}
        />
      </View>
    ) : null;

  const hasEventOnDate = (iso: string) =>
    reminders.some((r) => (r.date ?? todayString()) === iso) ||
    moviesByDate.some((g) => g.date === iso);

  const totalForDay = dayReminders.length + dayMovies.length;
  const isEmpty = totalForDay === 0;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={[styles.inner, { maxWidth: contentMaxWidth }]}>
        <View style={styles.header}>
          <View style={styles.headerText}>
            <Text style={[styles.title, { color: theme.text }]}>
              {t("schedule.title")}
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {t("schedule.tagline")}
            </Text>
          </View>
        </View>

        <View style={styles.monthRow}>
          <Pressable
            onPress={() => setMonthPickerOpen(true)}
            style={styles.monthSelector}
            accessibilityRole="button"
            accessibilityLabel={t("schedule.selectMonth")}
          >
            <Text style={[styles.monthText, { color: theme.text }]}>
              {monthLabel}
            </Text>
            <SymbolView
              name={{ ios: "chevron.down", android: "keyboard_arrow_down" }}
              size={16}
              tintColor={theme.text}
            />
          </Pressable>
          <View style={styles.monthArrows}>
            <Pressable
              onPress={() => changeWeek(-1)}
              hitSlop={8}
              style={styles.arrowBtn}
            >
              <SymbolView
                name={{ ios: "chevron.left", android: "chevron_left" }}
                size={18}
                tintColor={theme.textSecondary}
              />
            </Pressable>
            <Pressable
              onPress={() => changeWeek(1)}
              hitSlop={8}
              style={styles.arrowBtn}
            >
              <SymbolView
                name={{ ios: "chevron.right", android: "chevron_right" }}
                size={18}
                tintColor={theme.textSecondary}
              />
            </Pressable>
          </View>
        </View>

        <View style={styles.weekStrip}>
          {weekDays.map((d) => {
            const isSelected = d.iso === selectedDate;
            const hasDot = hasEventOnDate(d.iso);
            return (
              <Pressable
                key={d.iso}
                onPress={() => setSelectedDate(d.iso)}
                style={[
                  styles.dayCard,
                  {
                    backgroundColor: isSelected
                      ? theme.accent
                      : theme.backgroundElement,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.dayWeekday,
                    {
                      color: isSelected
                        ? "rgba(255,255,255,0.8)"
                        : theme.textSecondary,
                    },
                  ]}
                >
                  {d.weekdayShort}
                </Text>
                <Text
                  style={[
                    styles.dayNumber,
                    { color: isSelected ? "#ffffff" : theme.text },
                  ]}
                >
                  {d.dayNumber}
                </Text>
                <View
                  style={[
                    styles.dayDot,
                    {
                      backgroundColor: hasDot
                        ? isSelected
                          ? "#ffffff"
                          : theme.accent
                        : "transparent",
                    },
                  ]}
                />
              </Pressable>
            );
          })}
        </View>

        <View style={styles.pillsRow}>
          <View style={[styles.pill, { backgroundColor: theme.accent }]}>
            <Text style={[styles.pillText, { color: "#ffffff" }]}>
              {t("schedule.upcoming")} · {totalForDay}
            </Text>
          </View>
        </View>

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

        {status === "ready" && isEmpty && (
          <View
            style={[
              styles.emptyWrap,
              // The native tab bar floats over the content, so pad past it
              { paddingBottom: BottomTabInset + insets.bottom + 24 },
            ]}
          >
            <View style={styles.center}>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                {t("schedule.empty")}
              </Text>
            </View>
            {tvSection}
          </View>
        )}

        {status === "ready" && !isEmpty && (
          <FlatList
            style={styles.scroll}
            data={dayListItems}
            keyExtractor={(entry) => entry.key}
            renderItem={({ item: entry }) =>
              entry.kind === "reminder" ? (
                <ScheduleCard
                  item={entry.reminder.media}
                  dateLabel={
                    entry.reminder.date
                      ? formatHeaderDate(entry.reminder.date)
                      : undefined
                  }
                  onToggleReminder={() => void remove(entry.reminder.id)}
                />
              ) : (
                <ScheduleCard
                  item={entry.item}
                  dateLabel={
                    entry.item.releaseDate
                      ? formatHeaderDate(entry.item.releaseDate)
                      : undefined
                  }
                  onToggleReminder={(reminded) =>
                    reminded
                      ? void remove(entry.item.id)
                      : void add(entry.item, entry.item.releaseDate)
                  }
                />
              )
            }
            ItemSeparatorComponent={CardSeparator}
            ListHeaderComponent={
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {formatHeaderDate(selectedDate)}
                </Text>
                {selectedDate === todayString() && (
                  <Text style={[styles.todayTag, { color: theme.accent }]}>
                    {t("schedule.today")}
                  </Text>
                )}
              </View>
            }
            ListFooterComponent={tvSection ?? undefined}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: BottomTabInset + insets.bottom + 24 },
            ]}
          />
        )}
      </View>

      <Modal
        visible={monthPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMonthPickerOpen(false)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setMonthPickerOpen(false)}
        >
          <View
            style={[
              styles.modalSheet,
              {
                backgroundColor: theme.background,
                maxWidth: contentMaxWidth,
              },
            ]}
          >
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              {t("schedule.selectMonth")}
            </Text>
            <FlatList
              data={monthOptions}
              keyExtractor={(item) => item.key}
              renderItem={({ item }) => {
                const isCurrent =
                  item.date.getMonth() === baseDate.getMonth() &&
                  item.date.getFullYear() === baseDate.getFullYear();
                return (
                  <Pressable
                    onPress={() => handleSelectMonth(item.date)}
                    style={[
                      styles.monthOption,
                      isCurrent && {
                        backgroundColor: theme.backgroundElement,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.monthOptionText,
                        { color: isCurrent ? theme.accent : theme.text },
                      ]}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                );
              }}
            />
          </View>
        </Pressable>
      </Modal>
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
  },
  inner: {
    flex: 1,
    width: "100%",
    alignSelf: "center",
    paddingHorizontal: 16,
    gap: 14,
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
  headerText: {
    gap: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "500",
  },
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthSelector: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  monthText: {
    fontSize: 16,
    fontWeight: "700",
  },
  monthArrows: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  arrowBtn: {
    padding: 4,
  },
  weekStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  dayCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
    borderRadius: 16,
    gap: 4,
  },
  dayWeekday: {
    fontSize: 11,
    fontWeight: "600",
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: "700",
  },
  dayDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  pillsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  pill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  pillText: {
    fontSize: 13,
    fontWeight: "700",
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
    paddingTop: 4,
  },
  emptyWrap: {
    flex: 1,
  },
  tvSection: {
    gap: 10,
    marginTop: 20,
  },
  tvCardWrap: {
    width: 320,
  },
  tvCarousel: {
    gap: 12,
    paddingRight: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  todayTag: {
    fontSize: 12,
    fontWeight: "600",
  },
  cardSeparator: {
    height: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalSheet: {
    width: "100%",
    alignSelf: "center",
    borderRadius: 16,
    padding: 16,
    maxHeight: "60%",
    gap: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: "700",
  },
  monthOption: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
  },
  monthOptionText: {
    fontSize: 15,
    fontWeight: "600",
    textTransform: "capitalize",
  },
});
