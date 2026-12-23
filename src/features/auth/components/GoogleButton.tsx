import { Pressable, StyleSheet, Text, useColorScheme } from "react-native";
import { Image } from "expo-image";

import { useTranslation } from "@/i18n";

export function GoogleButton({
  onPress,
  disabled,
}: {
  onPress: () => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const dark = useColorScheme() === "dark";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        dark ? styles.buttonDark : styles.buttonLight,
        pressed && (dark ? styles.pressedDark : styles.pressedLight),
        disabled && styles.disabled,
      ]}
    >
      <Image
        source={require("@/assets/images/google-g.png")}
        style={styles.logo}
      />
      <Text style={[styles.label, dark && styles.labelDark]}>
        {t("auth.google")}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: "center",
    borderRadius: 24,
    flexDirection: "row",
    gap: 12,
    height: 48,
    justifyContent: "center",
    paddingHorizontal: 16,
    width: "100%",
  },
  buttonLight: {
    backgroundColor: "#FFFFFF",
    borderColor: "#747775",
    borderWidth: 1,
  },
  buttonDark: {
    backgroundColor: "#131314",
    borderColor: "#131314",
    borderWidth: 1,
  },
  pressedLight: {
    backgroundColor: "#F0F0F0",
  },
  pressedDark: {
    backgroundColor: "#2B2B2D",
  },
  disabled: {
    opacity: 0.5,
  },
  logo: {
    height: 20,
    width: 20,
  },
  label: {
    color: "#1F1F1F",
    fontSize: 16,
    fontWeight: "500",
  },
  labelDark: {
    color: "#E3E3E3",
  },
});
