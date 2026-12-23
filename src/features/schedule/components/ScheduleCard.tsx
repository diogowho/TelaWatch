import { Pressable, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";

import type { MediaItem } from "@/types/media";

import { useScheduleReminder } from "../hooks/use-schedule";

export function ScheduleCard({
  item,
  dateLabel,
  onToggleReminder,
  width = 120,
}: {
  item: MediaItem;
  dateLabel?: string;
  onToggleReminder: (reminded: boolean) => void;
  /** Cell width, computed by grids so the right number of cards fit per row */
  width?: number;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const reminder = useScheduleReminder(item.id);
  const reminded = reminder !== undefined;
  const posterHeight = Math.round((width * 180) / 120);

  return (
    <View style={[styles.card, { width }]}>
      <Pressable
        style={[styles.posterWrap, { width, height: posterHeight }]}
        accessibilityRole="button"
        accessibilityLabel={item.title}
        onPress={() => router.push(`/details/${item.id}`)}
      >
        {item.posterUrl ? (
          // expo-image caches posters on disk, so repeated renders are instant
          <Image
            source={{ uri: item.posterUrl }}
            style={[styles.poster, { width, height: posterHeight }]}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <View
            style={[
              styles.poster,
              {
                width,
                height: posterHeight,
                backgroundColor: item.posterColor,
              },
            ]}
          >
            <Text style={styles.posterInitial}>{item.title.charAt(0)}</Text>
          </View>
        )}
        <Pressable
          style={styles.bell}
          accessibilityRole="button"
          accessibilityLabel={
            reminded
              ? t("schedule.removeReminder", { title: item.title })
              : t("schedule.addReminder", { title: item.title })
          }
          hitSlop={8}
          onPress={() => onToggleReminder(reminded)}
        >
          <SymbolView
            name={
              reminded
                ? { ios: "bell.fill", android: "notifications" }
                : { ios: "bell", android: "notifications_none" }
            }
            size={22}
            tintColor={reminded ? theme.accent : "#ffffff"}
          />
        </Pressable>
      </Pressable>
      <Text style={[styles.title, { color: theme.text }]} numberOfLines={1}>
        {item.title}
      </Text>
      <Text style={[styles.meta, { color: theme.textSecondary }]}>
        {dateLabel ? `${dateLabel} · ` : ""}
        {item.year > 0 ? item.year : "—"} · {item.rating.toFixed(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 6,
  },
  posterWrap: {
    borderRadius: 12,
    overflow: "hidden",
  },
  poster: {
    alignItems: "center",
    justifyContent: "center",
  },
  posterInitial: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "700",
  },
  bell: {
    position: "absolute",
    top: 6,
    right: 6,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "rgba(0,0,0,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 13,
    fontWeight: "600",
  },
  meta: {
    fontSize: 12,
  },
});
