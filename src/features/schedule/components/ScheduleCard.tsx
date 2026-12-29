import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

import type { MediaItem } from "@/types/media";

import { useScheduleReminder } from "../hooks/use-schedule";

export function ScheduleCard({
  item,
  dateLabel,
  onToggleReminder,
}: {
  item: MediaItem;
  dateLabel?: string;
  onToggleReminder: (reminded: boolean) => void;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const reminder = useScheduleReminder(item.id);
  const reminded = reminder !== undefined;

  const typeLabel =
    item.type === "movie" ? t("schedule.film") : t("schedule.series");

  return (
    <Pressable
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={item.title}
      onPress={() => router.push(`/details/${item.id}`)}
    >
      <View style={styles.posterWrap}>
        {item.posterUrl ? (
          <Image
            source={{ uri: item.posterUrl }}
            style={styles.poster}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <View
            style={[
              styles.poster,
              {
                backgroundColor: item.posterColor,
              },
            ]}
          >
            <Text style={styles.posterInitial}>{item.title.charAt(0)}</Text>
          </View>
        )}
      </View>

      <View style={styles.info}>
        <View style={styles.topRow}>
          <Text
            style={[styles.dateText, { color: theme.accent }]}
            numberOfLines={1}
          >
            {dateLabel ?? (item.year > 0 ? String(item.year) : typeLabel)}
          </Text>

          <Pressable
            style={styles.actionBtn}
            accessibilityRole="button"
            accessibilityLabel={
              reminded
                ? t("schedule.removeReminder", { title: item.title })
                : t("schedule.addReminder", { title: item.title })
            }
            hitSlop={10}
            onPress={() => onToggleReminder(reminded)}
          >
            <SymbolView
              name={
                reminded
                  ? { ios: "bell.fill", android: "notifications" }
                  : { ios: "plus", android: "add" }
              }
              size={18}
              tintColor={reminded ? theme.accent : theme.textSecondary}
            />
          </Pressable>
        </View>

        <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
          {item.title}
        </Text>

        <Text
          style={[styles.meta, { color: theme.textSecondary }]}
          numberOfLines={1}
        >
          {typeLabel}
          {item.year > 0 ? ` · ${item.year}` : ""} · {item.rating.toFixed(1)}
        </Text>

        <View style={styles.footerRow}>
          <SymbolView
            name={
              item.type === "movie"
                ? { ios: "mappin.and.ellipse", android: "location_on" }
                : { ios: "tv", android: "tv" }
            }
            size={13}
            tintColor={theme.textSecondary}
          />
          <Text
            style={[styles.footerText, { color: theme.textSecondary }]}
            numberOfLines={1}
          >
            {reminded
              ? t("schedule.reminderOn")
              : t("schedule.tapCardForDetails")}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 16,
    gap: 12,
    width: "100%",
  },
  posterWrap: {
    width: 82,
    height: 82,
    borderRadius: 12,
    overflow: "hidden",
  },
  poster: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  posterInitial: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "700",
  },
  info: {
    flex: 1,
    gap: 3,
    justifyContent: "center",
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  dateText: {
    fontSize: 12,
    fontWeight: "700",
    flex: 1,
  },
  actionBtn: {
    padding: 2,
  },
  title: {
    fontSize: 16,
    fontWeight: "700",
  },
  meta: {
    fontSize: 12,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  footerText: {
    fontSize: 12,
    flex: 1,
  },
});
