import { useCallback } from "react";
import { useRouter } from "expo-router";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";

import { useAuth } from "@/features/auth";
import { useProfileDoc } from "@/features/profile";
import { useTranslation } from "@/i18n";
import { useAppPermissions } from "@/hooks/use-app-permissions";
import {
  useThemePreference,
  type ThemePreference,
} from "@/hooks/use-theme-preference";

import { usePermissionToggle } from "./use-permission-toggle";

export const themeOptions = ["system", "light", "dark"] as const;
export type { ThemePreference };

export function useSettings() {
  const router = useRouter();
  const { signOut } = useAuth();
  const { locale, setLocale } = useTranslation();
  const { profile } = useProfileDoc();
  const preference = useThemePreference((state) => state.preference);
  const setPreference = useThemePreference((state) => state.setPreference);
  const notificationsEnabled = useAppPermissions(
    (state) => state.notificationsEnabled,
  );
  const setNotificationsEnabled = useAppPermissions(
    (state) => state.setNotificationsEnabled,
  );
  const locationEnabled = useAppPermissions((state) => state.locationEnabled);
  const setLocationEnabled = useAppPermissions(
    (state) => state.setLocationEnabled,
  );

  // The settings screen draws its own header
  const goBack = useCallback(() => {
    router.back();
  }, [router]);

  const openEditProfile = useCallback(() => {
    router.push("/edit-profile");
  }, [router]);

  // Shown as the value of the "Edit profile" row
  const profileHandle = profile.handle ? `@${profile.handle}` : undefined;

  const handleSignOut = useCallback(() => {
    void signOut();
  }, [signOut]);

  // On iOS the per-app language lives in the system Settings app. Appending
  // the bundle id deep-links straight to this app's page
  const openSystemLanguageSettings = useCallback(() => {
    const bundleId = Constants.expoConfig?.ios?.bundleIdentifier;
    const open = bundleId
      ? Linking.openURL(`app-settings:${bundleId}`)
      : Linking.openSettings();
    open.catch(() => {
      // Keep in mind the iOS Simulator can't open the Settings app at all
    });
  }, []);

  const getNotificationsPermission = useCallback(
    () => Notifications.getPermissionsAsync(),
    [],
  );
  const requestNotificationsPermission = useCallback(
    () => Notifications.requestPermissionsAsync(),
    [],
  );
  const notificationsToggle = usePermissionToggle(
    getNotificationsPermission,
    requestNotificationsPermission,
    notificationsEnabled,
    setNotificationsEnabled,
  );

  const getLocationPermission = useCallback(
    () => Location.getForegroundPermissionsAsync(),
    [],
  );
  const requestLocationPermission = useCallback(
    () => Location.requestForegroundPermissionsAsync(),
    [],
  );
  const locationToggle = usePermissionToggle(
    getLocationPermission,
    requestLocationPermission,
    locationEnabled,
    setLocationEnabled,
  );

  return {
    goBack,
    openEditProfile,
    profileHandle,
    preference,
    setPreference,
    locale,
    setLocale,
    openSystemLanguageSettings,
    notificationsToggle,
    locationToggle,
    signOut: handleSignOut,
  };
}
