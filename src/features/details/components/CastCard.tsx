import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import type { CastMember } from "@/types/media";

export function CastCard({ member }: { member: CastMember }) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.backgroundElement,
        },
      ]}
    >
      {member.profileUrl ? (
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
            { backgroundColor: theme.backgroundSelected },
          ]}
        >
          <Text style={[styles.initial, { color: theme.textSecondary }]}>
            {member.name.charAt(0)}
          </Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={[styles.name, { color: theme.text }]} numberOfLines={1}>
          {member.name}
        </Text>
        {member.character ? (
          <Text
            style={[styles.character, { color: theme.accent }]}
            numberOfLines={1}
          >
            as {member.character}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 190,
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderRadius: 14,
    gap: 10,
  },
  photo: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  photoFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  initial: {
    fontSize: 18,
    fontWeight: "700",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
  },
  character: {
    fontSize: 13,
    fontWeight: "500",
  },
});
