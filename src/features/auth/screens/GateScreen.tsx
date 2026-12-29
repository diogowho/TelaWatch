import { useEffect, useRef } from "react";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { useContentMaxWidth } from "@/hooks/use-content-max-width";
import { useTheme } from "@/hooks/use-theme";
import { AppleButton } from "../components/AppleButton";
import { GoogleButton } from "../components/GoogleButton";
import { useAppleSignIn } from "../hooks/use-apple-sign-in";
import { useGoogleSignIn } from "../hooks/use-google-sign-in";
import { useAuth } from "../hooks/use-auth";
import { markGateDismissedByGesture } from "../gate-state";

// Presented as a native formSheet 😎
// a big rounded sheet that slides up from
// the bottom. Any button marks its choice before leaving, so only a swipe
// down (which pops this screen) is treated as "dismissed without choosing" 👍
export function GateScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { signInWithGoogle, errorKey: googleErrorKey } = useGoogleSignIn();
  const { signInWithApple, errorKey: appleErrorKey } = useAppleSignIn();
  const errorKey = googleErrorKey ?? appleErrorKey;
  const contentMaxWidth = useContentMaxWidth(400);

  const actionChosen = useRef(false);

  useEffect(() => {
    return () => {
      if (!actionChosen.current) markGateDismissedByGesture();
    };
  }, []);

  // A finished sign-in (Google or Apple) updates the user state from the
  // AuthProvider listener
  useEffect(() => {
    if (user) {
      actionChosen.current = true;
      router.dismissTo("/home");
    }
  }, [user, router]);

  const continueSignedOut = () => {
    actionChosen.current = true;
    // Dismiss the sheet and land on Home
    router.dismissTo("/home");
  };

  return (
    <View
      style={[
        styles.sheet,
        { paddingBottom: insets.bottom + 24, paddingTop: 20 },
      ]}
    >
      <Pressable onPress={continueSignedOut} hitSlop={12} style={styles.close}>
        <SymbolView
          name={{ ios: "xmark.circle.fill", android: "close" }}
          size={28}
          tintColor={theme.textSecondary}
        />
      </Pressable>

      <View style={[styles.content, { maxWidth: contentMaxWidth }]}>
        <SymbolView
          name={{ ios: "person.crop.circle", android: "person" }}
          size={64}
          tintColor={theme.accent}
          weight="light"
        />
        <Text style={[styles.title, { color: theme.text }]}>
          {t("auth.gate.title")}
        </Text>
        <Text style={[styles.message, { color: theme.textSecondary }]}>
          {t("auth.gate.message")}
        </Text>
        <View style={styles.actions}>
          <GoogleButton onPress={signInWithGoogle} />
          <AppleButton onPress={signInWithApple} />
          {errorKey !== null && (
            <Text style={[styles.error, { color: theme.error }]}>
              {t(errorKey)}
            </Text>
          )}
        </View>
        <Pressable onPress={continueSignedOut} hitSlop={12}>
          <Text style={[styles.continue, { color: theme.accent }]}>
            {t("auth.gate.continueSignedOut")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    paddingHorizontal: 24,
  },
  close: {
    alignSelf: "flex-start",
  },
  content: {
    alignItems: "center",
    flex: 1,
    gap: 16,
    justifyContent: "center",
    width: "100%",
    alignSelf: "center",
    paddingBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    textAlign: "center",
  },
  actions: {
    gap: 8,
    paddingTop: 8,
    width: "100%",
  },
  error: {
    fontSize: 14,
    textAlign: "center",
  },
  continue: {
    fontSize: 16,
  },
});
