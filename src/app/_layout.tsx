import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { I18nProvider } from "@/i18n";
import { AuthProvider } from "@/features/auth";
import { FavoritesSync } from "@/features/favorites";
import { ScheduleSync } from "@/features/schedule";
import { WatchlistSync } from "@/features/watchlist";

// Make the SplashScreen fade out over 800ms instead of cutting abruptly
SplashScreen.setOptions({ duration: 800, fade: true });

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <I18nProvider>
      <AuthProvider>
        {/* Subscribe the watchlist, favorites and schedule stores to the
            signed-in user's Firestore collections */}
        <WatchlistSync />
        <FavoritesSync />
        <ScheduleSync />
        <ThemeProvider
          value={colorScheme === "dark" ? DarkTheme : DefaultTheme}
        >
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen
              name="auth/gate"
              options={{ presentation: "formSheet" }}
            />
            <Stack.Screen
              name="edit-profile"
              options={{ presentation: "formSheet" }}
            />
            <Stack.Screen
              name="notifications"
              options={{ presentation: "pageSheet" }}
            />
          </Stack>
        </ThemeProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
