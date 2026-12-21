import { Platform, useColorScheme } from "react-native";
import {
  AppleAuthenticationButton,
  AppleAuthenticationButtonStyle,
  AppleAuthenticationButtonType,
} from "expo-apple-authentication";

export function AppleButton({ onPress }: { onPress: () => void }) {
  const dark = useColorScheme() === "dark";

  if (Platform.OS !== "ios") return null;

  return (
    <AppleAuthenticationButton
      buttonType={AppleAuthenticationButtonType.SIGN_IN}
      buttonStyle={
        dark
          ? AppleAuthenticationButtonStyle.WHITE
          : AppleAuthenticationButtonStyle.BLACK
      }
      cornerRadius={24}
      style={{ width: "100%", height: 48 }}
      onPress={onPress}
    />
  );
}
