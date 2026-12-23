import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SegmentedControl } from "@expo/ui/community/segmented-control";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";

import { useTranslation, type Locale } from "@/i18n";
import { MaxContentWidth } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useContentMaxWidth } from "@/hooks/use-content-max-width";
import { useTheme } from "@/hooks/use-theme";
import { AuthGate } from "@/features/auth";

import { SettingsGroup } from "../components/SettingsGroup";
import { SettingsRow } from "../components/SettingsRow";
import { SettingsSwitchRow } from "../components/SettingsSwitchRow";
import { themeOptions, useSettings } from "../hooks/use-settings";

const languageOptions: { label: string; locale: Locale }[] = [
  { label: "English", locale: "en" },
  { label: "Português", locale: "pt" },
];

export function SettingsScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const {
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
    signOut,
  } = useSettings();

  const themeLabels = [
    t("settings.theme.system"),
    t("settings.theme.light"),
    t("settings.theme.dark"),
  ];
  const currentLanguage = languageOptions.find((o) => o.locale === locale);
  const contentMaxWidth = useContentMaxWidth(MaxContentWidth);

  return (
    <AuthGate>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top,
              paddingBottom: insets.bottom + 24,
              maxWidth: contentMaxWidth,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Pressable
              onPress={goBack}
              accessibilityRole="button"
              accessibilityLabel={t("tabs.profile")}
              hitSlop={8}
              style={styles.back}
            >
              <SymbolView
                name={{ ios: "chevron.left", android: "arrow_back" }}
                size={20}
                tintColor={theme.accent}
              />
              <Text style={[styles.backLabel, { color: theme.accent }]}>
                {t("tabs.profile")}
              </Text>
            </Pressable>
          </View>
          <Text style={[styles.title, { color: theme.text }]}>
            {t("settings.title")}
          </Text>

          <SettingsGroup title={t("settings.profile")}>
            <SettingsRow
              icon={{ ios: "person.crop.circle", android: "person" }}
              label={t("settings.editProfile")}
              value={profileHandle}
              chevron
              onPress={openEditProfile}
            />
          </SettingsGroup>

          <SettingsGroup title={t("settings.appearance")}>
            <View style={styles.segmentCell}>
              {/* SegmentedControl brings its own native Host internally —
                wrapping it in another Host collapses it to zero width.
                `appearance` keeps the native control in sync with the
                effective theme even when overriding the system setting */}
              <SegmentedControl
                values={themeLabels}
                selectedIndex={themeOptions.indexOf(preference)}
                onChange={(event) =>
                  setPreference(
                    themeOptions[event.nativeEvent.selectedSegmentIndex],
                  )
                }
                tintColor={theme.accent}
                appearance={scheme ?? undefined}
                style={styles.segment}
                accessibilityLabel={t("settings.appearance")}
              />
            </View>
          </SettingsGroup>

          <SettingsGroup title={t("settings.language")}>
            {Platform.OS === "ios" ? (
              <SettingsRow
                icon={{ ios: "globe", android: "language" }}
                label={t("settings.language")}
                value={currentLanguage?.label}
                chevron
                onPress={openSystemLanguageSettings}
              />
            ) : (
              <View style={styles.segmentCell}>
                <SegmentedControl
                  values={languageOptions.map((o) => o.label)}
                  selectedIndex={languageOptions.findIndex(
                    (o) => o.locale === locale,
                  )}
                  onChange={(event) =>
                    setLocale(
                      languageOptions[event.nativeEvent.selectedSegmentIndex]
                        .locale,
                    )
                  }
                  tintColor={theme.accent}
                  appearance={scheme ?? undefined}
                  style={styles.segment}
                  accessibilityLabel={t("settings.language")}
                />
              </View>
            )}
          </SettingsGroup>

          <SettingsGroup title={t("settings.permissions")}>
            <SettingsSwitchRow
              icon={{ ios: "bell", android: "notifications" }}
              label={t("settings.notifications")}
              value={notificationsToggle.value}
              onValueChange={() => void notificationsToggle.toggle()}
            />
            <SettingsSwitchRow
              icon={{ ios: "location", android: "location_on" }}
              label={t("settings.location")}
              value={locationToggle.value}
              onValueChange={() => void locationToggle.toggle()}
              showSeparator
            />
          </SettingsGroup>

          <SettingsGroup title={t("settings.account")}>
            <SettingsRow
              icon={{
                ios: "rectangle.portrait.and.arrow.right",
                android: "logout",
              }}
              label={t("auth.signOut")}
              destructive
              onPress={signOut}
            />
          </SettingsGroup>
        </ScrollView>

        <Pressable
          onPress={() =>
            void WebBrowser.openBrowserAsync("https://www.themoviedb.org/")
          }
          accessibilityRole="link"
          accessibilityLabel={t("settings.tmdbAttribution")}
          style={[styles.attribution, { paddingBottom: insets.bottom + 8 }]}
        >
          <Image
            source={require("@/assets/images/tmdb-logo.png")}
            style={styles.attributionLogo}
            contentFit="contain"
          />
          <Text
            style={[styles.attributionText, { color: theme.textSecondary }]}
          >
            {t("settings.tmdbAttribution")}
          </Text>
        </Pressable>
      </View>
    </AuthGate>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  content: {
    gap: 20,
    paddingHorizontal: 16,
    width: "100%",
    alignSelf: "center",
  },
  attribution: {
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 24,
    paddingTop: 8,
  },
  attributionLogo: {
    width: 100,
    height: 13,
  },
  attributionText: {
    fontSize: 12,
    textAlign: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
  },
  back: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    marginLeft: -8,
    padding: 8,
  },
  backLabel: {
    fontSize: 17,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  // The segmented control stretches to the card width; its native Host sizes
  // the height to the control itself (matchContents vertical)
  segmentCell: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  segment: {
    alignSelf: "stretch",
  },
});
