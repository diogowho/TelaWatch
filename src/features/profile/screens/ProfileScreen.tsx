import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SymbolView } from "expo-symbols";

import { useTranslation } from "@/i18n";
import { BottomTabInset, MaxContentWidth } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { AuthGate, GoogleButton, useGoogleSignIn } from "@/features/auth";

import { FavoriteCard } from "../components/FavoriteCard";
import { ProfileHeader } from "../components/ProfileHeader";
import { StatsRow } from "../components/StatsRow";
import { useProfile } from "../hooks/use-profile";

export function ProfileScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const {
    user,
    handle,
    displayName,
    bio,
    stats,
    favorites,
    editingFavorites,
    toggleEditFavorites,
    removeFavorite,
    favoritesError,
    dismissFavoritesError,
    openSettings,
  } = useProfile();
  const { signInWithGoogle, errorKey } = useGoogleSignIn();

  return (
    <AuthGate>
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.content,
            // The native tab bar overlays content, so pad past it
            {
              paddingTop: insets.top,
              paddingBottom: BottomTabInset + insets.bottom + 24,
            },
          ]}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: theme.text }]}>
              {t("profile.title")}
            </Text>
            <Pressable
              onPress={openSettings}
              accessibilityRole="button"
              accessibilityLabel={t("profile.settings")}
              hitSlop={8}
            >
              <SymbolView
                name={{ ios: "gearshape", android: "settings" }}
                size={24}
                tintColor={theme.text}
              />
            </Pressable>
          </View>

          {user ? (
            <>
              {/* A rejected favorite write (e.g. Firestore rules not
                  deployed) drops the local pending entry, so say so */}
              {favoritesError !== null && (
                <View style={[styles.banner, { backgroundColor: theme.error }]}>
                  <Text style={styles.bannerText}>
                    {t(
                      favoritesError.code === "permission-denied"
                        ? "favorites.errorPermission"
                        : "favorites.errorSave",
                    )}
                  </Text>
                  <Pressable
                    onPress={dismissFavoritesError}
                    accessibilityRole="button"
                    accessibilityLabel={t("favorites.dismissError")}
                    hitSlop={8}
                  >
                    <SymbolView
                      name={{ ios: "xmark", android: "close" }}
                      size={16}
                      tintColor="#ffffff"
                    />
                  </Pressable>
                </View>
              )}
              <ProfileHeader
                user={user}
                handle={handle}
                displayName={displayName}
                bio={bio}
              />
              <StatsRow stats={stats} />

              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: theme.text }]}>
                  {t("profile.favorites")}
                </Text>
                <Pressable onPress={toggleEditFavorites} hitSlop={8}>
                  <Text style={[styles.edit, { color: theme.accent }]}>
                    {editingFavorites ? t("profile.done") : t("profile.edit")}
                  </Text>
                </Pressable>
              </View>
              {favorites.length > 0 ? (
                <View style={styles.favorites}>
                  {favorites.map((item) => (
                    <FavoriteCard
                      key={item.id}
                      item={item}
                      editing={editingFavorites}
                      onRemove={() => removeFavorite(item.id)}
                    />
                  ))}
                </View>
              ) : (
                <Text
                  style={[
                    styles.favoritesEmpty,
                    { color: theme.textSecondary },
                  ]}
                >
                  {t("profile.favoritesEmpty")}
                </Text>
              )}
            </>
          ) : (
            <View style={styles.signIn}>
              <GoogleButton onPress={signInWithGoogle} />
              {errorKey !== null && (
                <Text style={[styles.error, { color: theme.error }]}>
                  {t(errorKey)}
                </Text>
              )}
            </View>
          )}
        </ScrollView>

        {/* Required TMDB attribution, pinned to the bottom of the screen */}
        <Text
          style={[
            styles.attribution,
            {
              color: theme.textSecondary,
              paddingBottom: BottomTabInset + insets.bottom + 8,
            },
          ]}
        >
          {t("profile.tmdbAttribution")}
        </Text>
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
    maxWidth: MaxContentWidth,
    width: "100%",
    alignSelf: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
  },
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bannerText: {
    flex: 1,
    color: "#ffffff",
    fontSize: 13,
  },
  edit: {
    fontSize: 15,
    fontWeight: "600",
  },
  favorites: {
    flexDirection: "row",
    gap: 12,
  },
  favoritesEmpty: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
  },
  signIn: {
    gap: 8,
    marginTop: 32,
    width: "100%",
  },
  error: {
    fontSize: 14,
    textAlign: "center",
  },
  attribution: {
    fontSize: 12,
    textAlign: "center",
    paddingHorizontal: 24,
    paddingTop: 8,
  },
});
