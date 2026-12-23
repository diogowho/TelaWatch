import { useState } from "react";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTranslation, type TranslationKey } from "@/i18n";
import { useContentMaxWidth } from "@/hooks/use-content-max-width";
import { useTheme } from "@/hooks/use-theme";
import {
  AppleButton,
  GoogleButton,
  useAppleSignIn,
  useAuth,
  useGoogleSignIn,
} from "@/features/auth";

import { useProfileDoc } from "../hooks/use-profile-doc";
import {
  HandleTakenError,
  updateProfileDoc,
  type ProfileDoc,
} from "../services/profile-service";

const HANDLE_PATTERN = /^[a-z0-9._-]{3,20}$/;
const BIO_MAX_LENGTH = 160;

// A leading @ is display only, and handles are stored lowercase
function normalizeHandle(input: string): string {
  return input.trim().replace(/^@+/, "").toLowerCase();
}

// Presented as a formSheet from Settings. The photo always comes from the
// Google account, so only display name, handle and bio are editable here
export function EditProfileScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { signInWithGoogle, errorKey: googleErrorKey } = useGoogleSignIn();
  const { signInWithApple, errorKey: appleErrorKey } = useAppleSignIn();
  const errorKey = googleErrorKey ?? appleErrorKey;
  const { profile, loaded } = useProfileDoc();
  const contentMaxWidth = useContentMaxWidth(400);

  if (!user) {
    return (
      <View
        style={[
          styles.sheet,
          { backgroundColor: theme.background, paddingTop: 20 },
        ]}
      >
        <View style={[styles.signIn, { maxWidth: contentMaxWidth }]}>
          <Text style={[styles.title, { color: theme.text }]}>
            {t("editProfile.title")}
          </Text>
          <GoogleButton onPress={signInWithGoogle} />
          <AppleButton onPress={signInWithApple} />
          {errorKey !== null && (
            <Text style={[styles.error, { color: theme.error }]}>
              {t(errorKey)}
            </Text>
          )}
        </View>
      </View>
    );
  }

  if (!loaded) {
    return (
      <View
        style={[
          styles.sheet,
          styles.center,
          { backgroundColor: theme.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  return <ProfileForm initial={profile} bottomInset={insets.bottom} />;
}

function ProfileForm({
  initial,
  bottomInset,
}: {
  initial: ProfileDoc;
  bottomInset: number;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const router = useRouter();
  const { user } = useAuth();

  const [displayName, setDisplayName] = useState(initial.displayName);
  const [handleInput, setHandleInput] = useState(initial.handle);
  const [bio, setBio] = useState(initial.bio);
  const [saving, setSaving] = useState(false);
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);

  const handle = normalizeHandle(handleInput);
  const handleValid = handle === "" || HANDLE_PATTERN.test(handle);
  const canSave = user !== null && handleValid && !saving;

  const save = async () => {
    if (!canSave || !user) return;
    setSaving(true);
    setErrorKey(null);
    try {
      await updateProfileDoc(user.uid, {
        displayName: displayName.trim(),
        handle,
        bio: bio.trim(),
      });
      // The profile screen picks the change up through the live subscription
      router.back();
    } catch (error: unknown) {
      setErrorKey(
        error instanceof HandleTakenError
          ? "editProfile.handleTaken"
          : "editProfile.error",
      );
      setSaving(false);
    }
  };

  return (
    <ScrollView
      style={[styles.sheet, { backgroundColor: theme.background }]}
      contentContainerStyle={{ paddingBottom: bottomInset + 24 }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={t("common.cancel")}
          hitSlop={8}
        >
          <Text style={[styles.headerAction, { color: theme.accent }]}>
            {t("common.cancel")}
          </Text>
        </Pressable>
        <Text style={[styles.title, { color: theme.text }]}>
          {t("editProfile.title")}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={[styles.card, { backgroundColor: theme.backgroundElement }]}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {t("editProfile.displayName")}
          </Text>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder={t("editProfile.displayNamePlaceholder")}
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, { color: theme.text }]}
            maxLength={50}
            autoCapitalize="words"
            returnKeyType="next"
          />
        </View>
        <View
          style={[
            styles.separator,
            { backgroundColor: theme.backgroundSelected },
          ]}
        />
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {t("editProfile.handle")}
          </Text>
          <View style={styles.handleRow}>
            <Text style={[styles.handlePrefix, { color: theme.textSecondary }]}>
              @
            </Text>
            <TextInput
              value={handleInput}
              onChangeText={setHandleInput}
              placeholder="username"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, styles.handleInput, { color: theme.text }]}
              maxLength={20}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />
          </View>
          {!handleValid && (
            <Text style={[styles.hint, { color: theme.error }]}>
              {t("editProfile.handleHint")}
            </Text>
          )}
        </View>
        <View
          style={[
            styles.separator,
            { backgroundColor: theme.backgroundSelected },
          ]}
        />
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {t("editProfile.bio")}
          </Text>
          <TextInput
            value={bio}
            onChangeText={setBio}
            placeholder={t("editProfile.bioPlaceholder")}
            placeholderTextColor={theme.textSecondary}
            style={[styles.input, styles.bioInput, { color: theme.text }]}
            maxLength={BIO_MAX_LENGTH}
            multiline
            textAlignVertical="top"
          />
          <Text style={[styles.counter, { color: theme.textSecondary }]}>
            {bio.length}/{BIO_MAX_LENGTH}
          </Text>
        </View>
      </View>

      {errorKey !== null && (
        <Text style={[styles.error, { color: theme.error }]}>
          {t(errorKey)}
        </Text>
      )}

      <Pressable
        onPress={() => void save()}
        disabled={!canSave}
        accessibilityRole="button"
        accessibilityLabel={t("editProfile.save")}
        style={[
          styles.saveButton,
          { backgroundColor: theme.accent },
          !canSave && styles.saveButtonDisabled,
        ]}
      >
        <Text style={styles.saveButtonText}>
          {saving ? t("editProfile.saving") : t("editProfile.save")}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  sheet: {
    flex: 1,
    paddingHorizontal: 16,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
  },
  signIn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    alignSelf: "center",
    width: "100%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
    marginBottom: 16,
  },
  headerAction: {
    fontSize: 16,
  },
  headerSpacer: {
    width: 60,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
  },
  card: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  field: {
    paddingVertical: 10,
    gap: 6,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginHorizontal: -16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    fontSize: 16,
    paddingVertical: 4,
  },
  handleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  handlePrefix: {
    fontSize: 16,
  },
  handleInput: {
    flex: 1,
  },
  bioInput: {
    minHeight: 88,
  },
  counter: {
    fontSize: 12,
    textAlign: "right",
  },
  hint: {
    fontSize: 12,
  },
  error: {
    fontSize: 14,
    textAlign: "center",
    marginTop: 12,
  },
  saveButton: {
    marginTop: 20,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: "center",
  },
  saveButtonDisabled: {
    opacity: 0.5,
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },
});
