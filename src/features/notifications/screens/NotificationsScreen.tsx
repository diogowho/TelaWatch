import { useMemo } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";
import { todayString, useScheduleStore } from "@/features/schedule";
import type { ScheduleReminder } from "@/features/schedule";

function ReminderRow({
  reminder,
  dateLabel,
}: {
  reminder: ScheduleReminder;
  dateLabel: string | null;
}) {
  const theme = useTheme();
  const router = useRouter();
  const { media } = reminder;
  const meta = [dateLabel, media.year > 0 ? String(media.year) : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <Pressable
      style={styles.row}
      accessibilityRole="button"
      accessibilityLabel={media.title}
      onPress={() => router.push(`/details/${media.id}`)}
    >
      {media.posterUrl ? (
        // expo-image caches posters on disk, so repeated renders are instant
        <Image
          source={{ uri: media.posterUrl }}
          style={styles.poster}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View
          style={[
            styles.poster,
            styles.posterFallback,
            { backgroundColor: media.posterColor },
          ]}
        >
          <Text style={styles.posterInitial}>{media.title.charAt(0)}</Text>
        </View>
      )}
      <View style={styles.rowText}>
        <Text
          style={[styles.rowTitle, { color: theme.text }]}
          numberOfLines={1}
        >
          {media.title}
        </Text>
        {meta !== "" && (
          <Text
            style={[styles.rowMeta, { color: theme.textSecondary }]}
            numberOfLines={1}
          >
            {meta}
          </Text>
        )}
      </View>
      <SymbolView
        name={{ ios: "bell.fill", android: "notifications" }}
        size={18}
        tintColor={theme.accent}
      />
    </Pressable>
  );
}

export function NotificationsScreen() {
  const { t, locale } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const reminders = useScheduleStore((state) => state.reminders);
  const status = useScheduleStore((state) => state.status);
  const retry = useScheduleStore((state) => state.retry);

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: "short",
        day: "numeric",
        month: "short",
      }),
    [locale],
  );

  const labelFor = (date: string | null) =>
    date === null
      ? null
      : date === todayString()
        ? t("schedule.today")
        : dateFormatter.format(new Date(`${date}T00:00:00`));

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.background, paddingTop: insets.top },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>
          {t("notifications.title")}
        </Text>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t("common.cancel")}
          hitSlop={8}
        >
          <SymbolView
            name={{ ios: "xmark.circle.fill", android: "close" }}
            size={26}
            tintColor={theme.textSecondary}
          />
        </Pressable>
      </View>

      {status === "loading" && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      )}

      {status === "error" && (
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: theme.text }]}>
            {t("schedule.error")}
          </Text>
          <Pressable
            onPress={retry}
            style={[styles.retryButton, { backgroundColor: theme.accent }]}
          >
            <Text style={styles.retryText}>{t("common.retry")}</Text>
          </Pressable>
        </View>
      )}

      {status === "ready" && reminders.length === 0 && (
        <View style={styles.center}>
          <SymbolView
            name={{ ios: "bell.slash", android: "notifications_off" }}
            size={40}
            tintColor={theme.textSecondary}
          />
          <Text style={[styles.emptyTitle, { color: theme.text }]}>
            {t("notifications.empty")}
          </Text>
          <Text style={[styles.emptyHint, { color: theme.textSecondary }]}>
            {t("notifications.emptyHint")}
          </Text>
        </View>
      )}

      {status === "ready" && reminders.length > 0 && (
        <FlatList
          data={reminders}
          keyExtractor={(reminder) => reminder.id}
          renderItem={({ item }) => (
            <ReminderRow reminder={item} dateLabel={labelFor(item.date)} />
          )}
          contentContainerStyle={{
            paddingBottom: insets.bottom + 24,
            paddingHorizontal: 16,
          }}
          ItemSeparatorComponent={() => (
            <View
              style={[
                styles.separator,
                { backgroundColor: theme.backgroundElement },
              ]}
            />
          )}
        />
      )}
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
    marginTop: 8,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 24,
  },
  errorText: {
    fontSize: 15,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    marginTop: 8,
  },
  retryText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "600",
    marginTop: 8,
  },
  emptyHint: {
    fontSize: 14,
    textAlign: "center",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  poster: {
    width: 44,
    height: 66,
    borderRadius: 8,
  },
  posterFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  posterInitial: {
    color: "#ffffff",
    fontSize: 18,
    fontWeight: "700",
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: "600",
  },
  rowMeta: {
    fontSize: 13,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 56,
  },
});
