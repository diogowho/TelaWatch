import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";
import type { User } from "firebase/auth";

import { useTheme } from "@/hooks/use-theme";

export function ProfileHeader({
  user,
  handle,
  displayName,
  bio,
}: {
  user: User;
  handle: string;
  displayName: string;
  bio: string;
}) {
  const theme = useTheme();
  // The stored display name wins, then the Google account name if doesn't exist
  const name = displayName || user.displayName || user.email || "";

  return (
    <View style={styles.header}>
      <View style={styles.top}>
        {user.photoURL ? (
          // expo-image caches the avatar on disk, so it renders instantly
          <Image
            source={{ uri: user.photoURL }}
            style={styles.avatar}
            contentFit="cover"
            transition={150}
          />
        ) : (
          <View
            style={[
              styles.avatar,
              styles.avatarFallback,
              { backgroundColor: theme.accent },
            ]}
          >
            <Text style={styles.avatarInitial}>
              {name.charAt(0).toUpperCase() || "?"}
            </Text>
          </View>
        )}
        <View style={styles.id}>
          <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
            {name}
          </Text>
          {handle !== "" && (
            <Text
              style={[styles.handle, { color: theme.accent }]}
              numberOfLines={1}
            >
              {handle}
            </Text>
          )}
        </View>
      </View>
      {/* The bio stays hidden until the user sets one */}
      {bio !== "" && (
        <Text style={[styles.bio, { color: theme.textSecondary }]}>{bio}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 12,
  },
  top: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  avatarFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "700",
  },
  id: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 20,
    fontWeight: "700",
  },
  handle: {
    fontSize: 15,
  },
  bio: {
    fontSize: 14,
    lineHeight: 20,
  },
});
