import { StyleSheet, Text, View } from "react-native";

import { useTranslation, type TranslationKey } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";

export function PlaceholderScreen({ titleKey }: { titleKey: TranslationKey }) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <Text style={[styles.title, { color: theme.text }]}>{t(titleKey)}</Text>
      <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
        {t("common.comingSoon")}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
  },
  subtitle: {
    fontSize: 14,
  },
});
