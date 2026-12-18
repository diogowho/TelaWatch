import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useColorScheme } from "react-native";

import { I18nProvider, useTranslation } from "@/i18n";
import { AuthProvider } from "@/features/auth";

// Make the SplashScreen fade out over 800ms instead of cutting abruptly
SplashScreen.setOptions({ duration: 800, fade: true });

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <I18nProvider>
      <AuthProvider>
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <RootStack />
        </ThemeProvider>
      </AuthProvider>
    </I18nProvider>
  );
}

function RootStack() {
  const { t } = useTranslation();

  return (
    <Stack screenOptions={{ headerShown: false }}>
      {/* The sign-in gate opens as a big native sheet */}
      <Stack.Screen name="auth/gate" options={{ presentation: "formSheet" }} />
      {/* Settings pushes on top of the tabs with a native header & back button */}
      <Stack.Screen
        name="settings"
        options={{
          headerShown: true,
          title: t("settings.title"),
          headerBackTitle: t("tabs.profile"),
        }}
      />
    </Stack>
  );
}
