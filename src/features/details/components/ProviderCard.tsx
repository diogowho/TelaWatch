import { Image } from "expo-image";
import { StyleSheet, Text, View } from "react-native";

import { useTheme } from "@/hooks/use-theme";
import type { WatchProvider } from "@/types/media";

export function ProviderCard({
  provider,
  subtitle,
}: {
  provider: WatchProvider;
  subtitle: string;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.providerCard,
        { backgroundColor: theme.backgroundElement },
      ]}
    >
      {provider.logoUrl ? (
        <Image
          source={{ uri: provider.logoUrl }}
          style={styles.providerLogo}
          contentFit="cover"
          transition={150}
        />
      ) : (
        <View
          style={[
            styles.providerLogo,
            styles.providerFallback,
            { backgroundColor: theme.background },
          ]}
        >
          <Text style={[styles.providerInitial, { color: theme.accent }]}>
            {provider.name.charAt(0)}
          </Text>
        </View>
      )}
      <View style={styles.providerInfo}>
        <Text
          style={[styles.providerName, { color: theme.text }]}
          numberOfLines={1}
        >
          {provider.name}
        </Text>
        <Text
          style={[styles.providerSubtitle, { color: theme.textSecondary }]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  providerCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 14,
    minWidth: 160,
  },
  providerLogo: {
    width: 32,
    height: 32,
    borderRadius: 8,
  },
  providerFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  providerInitial: {
    fontSize: 15,
    fontWeight: "700",
  },
  providerInfo: {
    flexShrink: 1,
  },
  providerName: {
    fontSize: 14,
    fontWeight: "700",
  },
  providerSubtitle: {
    fontSize: 12,
  },
});
