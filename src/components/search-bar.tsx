import { Platform, Pressable, StyleSheet, TextInput, View } from "react-native";
import { SymbolView } from "expo-symbols";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";

import { useTranslation } from "@/i18n";

export function SearchBar({
  value,
  onChangeText,
}: {
  value: string;
  onChangeText: (text: string) => void;
}) {
  const { t } = useTranslation();

  const field = (
    <>
      <SymbolView
        name={{ ios: "magnifyingglass", android: "search" }}
        size={20}
        tintColor="#64748B"
      />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={t("home.searchPlaceholder")}
        placeholderTextColor="#64748B"
        style={styles.input}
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
            tintColor="#64748B"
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
        tintColor="#E8EBF2"
        style={styles.field}
      >
        {field}
      </GlassView>
    );
  }

  return <View style={styles.field}>{field}</View>;
}

const styles = StyleSheet.create({
  field: {
    width: "100%",
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8EBF2",
    borderRadius: 22,
    paddingHorizontal: 16,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: "#002b66",
    paddingVertical: 0,
  },
});
