import { SymbolView } from "expo-symbols";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BottomTabInset } from "@/constants/theme";
import { AuthGate } from "@/features/auth";
import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

import { ScheduleCard } from "../components/ScheduleCard";
import { useScheduleActions } from "../hooks/use-schedule";
import { todayString, useScheduleData } from "../hooks/use-schedule-data";
import { useScheduleStore } from "../store";

type TabKey = "upcoming" | "watched";

function toIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getWeekDays(baseDate: Date) {
  const day = baseDate.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(baseDate);
  monday.setDate(baseDate.getDate() + diffToMonday);

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return {
      iso: toIsoDate(d),
      dayNumber: d.getDate(),
      weekdayShort: d.toLocaleDateString("en-US", { weekday: "narrow" }),
    };
  });
}

function getMonthOptions(centerDate: Date, locale: string) {
  const options: { key: string; label: string; date: Date }[] = [];
  const formatter = new Intl.DateTimeFormat(locale, {
    month: "long",
    year: "numeric",
  });
  for (let offset = -6; offset <= 6; offset++) {
    const d = new Date(
      centerDate.getFullYear(),
      centerDate.getMonth() + offset,
      1,
    );
    options.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: formatter.format(d),
      date: d,
    });
  }
  return options;
}

function ScheduleContent() {
  const { t, locale } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  const [activeTab, setActiveTab] = useState<TabKey>("upcoming");
  const [baseDate, setBaseDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<string>(todayString());
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  const { status, error, retry, moviesByDate } = useScheduleData();
  const reminders = useScheduleStore((state) => state.reminders);
  const writeError = useScheduleStore((state) => state.writeError);
  const hint = useScheduleStore((state) => state.hint);
  const { add, remove, dismissError } = useScheduleActions();
  const notice = writeError ?? hint;

  const weekDays = useMemo(() => getWeekDays(baseDate), [baseDate]);
  const monthOptions = useMemo(
    () => getMonthOptions(new Date(), locale),
    [locale],
  );

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
      }).format(baseDate),
    [baseDate, locale],
  );

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "long",
        month: "short",
        day: "numeric",
      }),
    [locale],
  );

  const formatHeaderDate = (date: string) =>
    dateFormatter.format(new Date(`${date}T00:00:00`));

  const changeWeek = (deltaWeeks: number) => {
    const next = new Date(baseDate);
    next.setDate(next.getDate() + deltaWeeks * 7);
    setBaseDate(next);
  };

  const handleSelectMonth = (date: Date) => {
    setBaseDate(date);
    setSelectedDate(toIsoDate(date));
    setMonthPickerOpen(false);
  };

  const dayReminders = useMemo(
    () => reminders.filter((r) => (r.date ?? todayString()) === selectedDate),
    [reminders, selectedDate],
  );

  const dayMovies = useMemo(() => {
    const group = moviesByDate.find((g) => g.date === selectedDate);
    return group ? group.items : [];
  }, [moviesByDate, selectedDate]);

  const hasEventOnDate = (iso: string) =>
    reminders.some((r) => r.date === iso) ||
    moviesByDate.some((g) => g.date === iso);

  const totalForDay = dayReminders.length + dayMovies.length;
  const isEmpty = activeTab === "watched" || totalForDay === 0;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.text }]}>
            {t("schedule.title")}
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            Good stories. Time well spent.
          </Text>
        </View>
        <Pressable
          onPress={() => {}}
          accessibilityRole="button"
          accessibilityLabel="Add to schedule"
          style={[styles.addButton, { backgroundColor: theme.accent }]}
        >
          <SymbolView
            name={{ ios: "plus", android: "add" }}
            size={22}
            tintColor="#ffffff"
          />
        </Pressable>
      </View>

      <View style={styles.monthRow}>
        <Pressable
          onPress={() => setMonthPickerOpen(true)}
          style={styles.monthSelector}
          accessibilityRole="button"
          accessibilityLabel="Select month"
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
              tintColor={theme.text}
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
        <Pressable
          onPress={() => setActiveTab("upcoming")}
          style={[
            styles.pill,
            {
              backgroundColor:
                activeTab === "upcoming"
                  ? theme.accent
                  : theme.backgroundElement,
            },
          ]}
        >
          <Text
            style={[
              styles.pillText,
              {
                color:
                  activeTab === "upcoming" ? "#ffffff" : theme.textSecondary,
              },
            ]}
          >
            Upcoming · {totalForDay}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setActiveTab("watched")}
          style={[
            styles.pill,
            {
              backgroundColor:
                activeTab === "watched"
                  ? theme.accent
                  : theme.backgroundElement,
            },
          ]}
        >
          <Text
            style={[
              styles.pillText,
              {
                color:
                  activeTab === "watched" ? "#ffffff" : theme.textSecondary,
              },
            ]}
          >
            Watched
          </Text>
        </Pressable>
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
        <View style={styles.center}>
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            {activeTab === "watched"
              ? "No watched titles yet"
              : t("schedule.empty")}
          </Text>
        </View>
      )}

      {status === "ready" && !isEmpty && (
        <ScrollView
          style={styles.scroll}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: BottomTabInset + insets.bottom + 24 },
          ]}
        >
          <View style={styles.section}>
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

            <View style={styles.cardsColumn}>
              {dayReminders.map((reminder) => (
                <ScheduleCard
                  key={`rem-${reminder.id}`}
                  item={reminder.media}
                  dateLabel={
                    reminder.date ? formatHeaderDate(reminder.date) : undefined
                  }
                  onToggleReminder={() => void remove(reminder.id)}
                />
              ))}

              {dayMovies.map((item) => (
                <ScheduleCard
                  key={item.id}
                  item={item}
                  dateLabel={
                    item.releaseDate
                      ? formatHeaderDate(item.releaseDate)
                      : undefined
                  }
                  onToggleReminder={(reminded) =>
                    reminded
                      ? void remove(item.id)
                      : void add(item, item.releaseDate)
                  }
                />
              ))}
            </View>
          </View>

          <Pressable
            style={[
              styles.nudgeCard,
              { backgroundColor: theme.backgroundElement },
            ]}
          >
            <SymbolView
              name={{ ios: "bell", android: "notifications" }}
              size={20}
              tintColor={theme.accent}
            />
            <View style={styles.nudgeTextWrap}>
              <Text style={[styles.nudgeTitle, { color: theme.text }]}>
                A little nudge before showtime
              </Text>
              <Text
                style={[styles.nudgeSubtitle, { color: theme.textSecondary }]}
              >
                Reminders on · 30 minutes before each plan
              </Text>
            </View>
            <SymbolView
              name={{ ios: "chevron.right", android: "chevron_right" }}
              size={16}
              tintColor={theme.textSecondary}
            />
          </Pressable>
        </ScrollView>
      )}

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
            style={[styles.modalSheet, { backgroundColor: theme.background }]}
          >
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Select month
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
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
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
    gap: 20,
    paddingTop: 4,
  },
  section: {
    gap: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  todayTag: {
    fontSize: 12,
    fontWeight: "600",
  },
  cardsColumn: {
    gap: 12,
  },
  nudgeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 16,
    marginTop: 4,
  },
  nudgeTextWrap: {
    flex: 1,
    gap: 2,
  },
  nudgeTitle: {
    fontSize: 14,
    fontWeight: "700",
  },
  nudgeSubtitle: {
    fontSize: 12,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  modalSheet: {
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
