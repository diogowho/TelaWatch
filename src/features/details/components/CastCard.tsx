import { StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

import { useTheme } from "@/hooks/use-theme";
import type { CastMember } from "@/types/media";

export function CastCard({ member }: { member: CastMember }) {
  const theme = useTheme();

  return (
    <View style={styles.card}>
      {member.profileUrl ? (
        // expo-image caches portraits on disk, so repeated renders are instant
        <Image
          source={{ uri: member.profileUrl }}
          style={styles.photo}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View
          style={[
            styles.photo,
            styles.photoFallback,
            { backgroundColor: theme.backgroundElement },
          ]}
        >
          <Text style={[styles.initial, { color: theme.textSecondary }]}>
            {member.name.charAt(0)}
          </Text>
        </View>
      )}
      <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
        {member.name}
      </Text>
      <Text
        style={[styles.character, { color: theme.textSecondary }]}
        numberOfLines={1}
      >
        {member.character}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 88,
    gap: 4,
  },
  photo: {
    width: 88,
    height: 132,
    borderRadius: 10,
  },
  photoFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  initial: {
    fontSize: 28,
    fontWeight: "700",
  },
  name: {
    fontSize: 12,
    fontWeight: "600",
  },
  character: {
    fontSize: 11,
  },
});
