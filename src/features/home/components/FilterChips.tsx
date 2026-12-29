import { SegmentedControl } from "@expo/ui/community/segmented-control";
import { StyleSheet } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { useTranslation, type TranslationKey } from "@/i18n";

import type { MediaFilter } from "../types";

const FILTERS: { key: MediaFilter; labelKey: TranslationKey }[] = [
  { key: "all", labelKey: "home.filters.all" },
  { key: "movie", labelKey: "home.filters.movies" },
  { key: "tv", labelKey: "home.filters.tv" },
];

export function FilterChips({
  active,
  onChange,
}: {
  active: MediaFilter;
  onChange: (filter: MediaFilter) => void;
}) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <SegmentedControl
      values={FILTERS.map((filter) => t(filter.labelKey))}
      selectedIndex={FILTERS.findIndex((filter) => filter.key === active)}
      onChange={(event) =>
        onChange(FILTERS[event.nativeEvent.selectedSegmentIndex]?.key ?? "all")
      }
      tintColor={theme.accent}
      style={styles.control}
    />
  );
}

const styles = StyleSheet.create({
  control: {
    alignSelf: "stretch",
  },
});
