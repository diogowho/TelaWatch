import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { Host, SearchBar, Text } from "@expo/ui/jetpack-compose";
import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const [query, setQuery] = useState("");
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.logoContainer}>
          <Image
            style={styles.image}
            source={require("@/assets/tele.icon/tele.png")}
            contentFit="contain"
          />
        </View>

        <Host matchContents style={styles.searchBar}>
          <SearchBar onSearch={(searchText) => setQuery(searchText)}>
            <SearchBar.Placeholder>
              <Text>Films, anime, shows...</Text>
            </SearchBar.Placeholder>
          </SearchBar>
        </Host>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    flexDirection: "row",
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    alignItems: "center",
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
    maxWidth: MaxContentWidth,
  },
  logoContainer: {
    alignItems: "center",
    marginTop: Spacing.three,
  },
  image: {
    width: 120,
    height: 120,
    position: "fixed",
  },
  searchBar: {
    width: "100%",
  },
});
