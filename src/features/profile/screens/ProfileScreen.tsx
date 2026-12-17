import { StyleSheet, Text, View } from "react-native";
import { Button, Host } from "@expo/ui";

import { useTranslation } from "@/i18n";
import { useTheme } from "@/hooks/use-theme";
import { AuthGate, GoogleButton, useAuth, useGoogleSignIn } from "@/features/auth";

export function ProfileScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const { signInWithGoogle, errorKey } = useGoogleSignIn();

  return (
    <AuthGate>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.title, { color: theme.text }]}>{t("profile.title")}</Text>
        {user ? (
          <>
            <Text style={[styles.email, { color: theme.textSecondary }]}>
              {t("profile.signedInAs")} {user.email}
            </Text>
            <Host matchContents>
              <Button
                label={t("auth.signOut")}
                variant="outlined"
                onPress={() => {
                  void signOut();
                }}
              />
            </Host>
          </>
        ) : (
          <View style={styles.signIn}>
            <GoogleButton onPress={signInWithGoogle} />
            {errorKey !== null && (
              <Text style={[styles.error, { color: theme.error }]}>{t(errorKey)}</Text>
            )}
          </View>
        )}
      </View>
    </AuthGate>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "600",
  },
  email: {
    fontSize: 15,
  },
  signIn: {
    gap: 8,
    maxWidth: 320,
    width: "100%",
  },
  error: {
    fontSize: 14,
    textAlign: "center",
  },
});
