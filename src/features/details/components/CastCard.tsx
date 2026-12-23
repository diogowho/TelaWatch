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
  );
}

const styles = StyleSheet.create({
  card: {
    width: 190,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 4,
    justifyContent: "center",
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
