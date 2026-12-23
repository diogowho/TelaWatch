import { Pressable, StyleSheet, Text, View } from "react-native";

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

  return (
    <View style={styles.buttonsRowContainer}>
      {FILTERS.map((filter) => {
        const isActive = filter.key === active;
        return (
          <Pressable
            key={filter.key}
            style={({ pressed }) => [
              styles.buttonsRow,
              isActive && styles.activeButton,
              pressed && { opacity: 0.6 },
            ]}
            onPress={() => onChange(filter.key)}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive }}
          >
            <Text
              style={[styles.buttonText, isActive && styles.activeButtonText]}
            >
              {t(filter.labelKey)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  buttonsRowContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    gap: 8,
  },
  buttonsRow: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#002b66",
    fontSize: 14,
    fontWeight: "bold",
  },
  activeButton: {
    backgroundColor: "#0038b8",
    borderColor: "#1044bc",
  },
  activeButtonText: {
    color: "#FFFFFF",
  },
});
