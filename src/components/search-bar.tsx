import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";

export function SearchBar({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (text: string) => void;
}) {
  const { t } = useTranslation();
  const theme = useTheme();

  const field = (
    <>
      <SymbolView
        name={{ ios: "magnifyingglass", android: "search" }}
        size={16}
        tintColor={theme.textSecondary}
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t("home.searchPlaceholder")}
        placeholderTextColor={theme.textSecondary}
        style={[styles.input, { color: theme.text }]}
        autoCapitalize="none"
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      {value.length > 0 && Platform.OS === "android" && (
        <Pressable onPress={() => onChangeText("")} hitSlop={8}>
          <SymbolView
            name={{ ios: "xmark.circle.fill", android: "close" }}
            size={16}
            tintColor={theme.textSecondary}
          />
        </Pressable>
      )}
    </>
  );

  // On iOS 26+ the native search field is a Liquid Glass pill
  // Here we replicate it with GlassView
  // Older iOS and Android fall back to a solid platform-styled field
  if (Platform.OS === "ios" && isLiquidGlassAvailable()) {
    return (
      <GlassView
        glassEffectStyle="regular"
        tintColor={theme.backgroundElement}
        style={[styles.field, styles.iosField]}
      >
        {field}
      </GlassView>
    );
  }

  return (
    <View
      style={[
        styles.field,
        { backgroundColor: theme.backgroundElement },
        Platform.select({ ios: styles.iosField, android: styles.androidField }),
      ]}
    >
      {field}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
  },
  iosField: {
    height: 38,
    borderRadius: 19, // fully rounded pill
  },
  androidField: {
    height: 48,
    borderRadius: 24,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
});
