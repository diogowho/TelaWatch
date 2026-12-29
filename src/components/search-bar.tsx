import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import { SymbolView } from "expo-symbols";
import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import { useTranslation } from "@/i18n";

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
            size={18}
            tintColor={theme.textSecondary}
          />
        </Pressable>
      )}
    </>
  );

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
        Platform.OS === "ios" ? styles.iosField : styles.androidField,
        { backgroundColor: theme.backgroundElement },
      ]}
    >
      {field}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    width: "100%",
    height: 44,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 8,
  },
  iosField: {
    borderRadius: 22,
  },
  androidField: {
    borderRadius: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 0,
  },
});
