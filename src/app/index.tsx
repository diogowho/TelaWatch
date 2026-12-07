import { ThemedView } from "@/components/themed-view";
import { BottomTabInset, MaxContentWidth, Spacing } from "@/constants/theme";
import { Host, Icon } from "@expo/ui";
import { Image } from "expo-image";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState("For you");
  const [location, setLocation] = useState("Lisboa");

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.logoContainer}>
          <View style={styles.topBar}>
            <Image
              style={styles.image}
              source={require("@/assets/tele.icon/tele.png")}
              contentFit="contain"
              contentPosition="left"
            />
            <Text style={styles.text}>Find your next story.</Text>
          </View>

          <Pressable
            style={({ pressed }) => [
              styles.button,
              pressed && { opacity: 0.6 },
            ]}
            // para o onPress={() => {}}
          >
            <Host matchContents>
              <Icon
                name={Icon.select({
                  ios: "bell",
                  android: require("@expo/material-symbols/notifications.xml"),
                })}
                size={23}
                color="#002b66"
              />
            </Host>
          </Pressable>
        </View>

        <View style={styles.searchBar}>
          <Host matchContents>
            <Icon
              name={Icon.select({
                ios: "star",
                android: require("@expo/material-symbols/search.xml"),
              })}
              size={20}
              color="#64748B"
            />
          </Host>
          <TextInput
            style={styles.searchInput}
            placeholder="Films, anime, shows..."
            placeholderTextColor="#64748B"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
        </View>

        <View style={styles.buttonsRowContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.buttonsRow,
              selected === "For you" && styles.activeButton,
              pressed && { opacity: 0.6 },
            ]}
            onPress={() => setSelected("For you")}
          >
            <Text
              style={[
                styles.buttonText,
                selected === "For you" && styles.activeButtonText,
              ]}
            >
              For you
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.buttonsRow,
              selected === "Films" && styles.activeButton,
              pressed && { opacity: 0.6 },
            ]}
            onPress={() => {
              setSelected("Films");
            }}
          >
            <Text
              style={[
                styles.buttonText,
                selected === "Films" && styles.activeButtonText,
              ]}
            >
              Films
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.buttonsRow,
              selected === "Anime" && styles.activeButton,
              pressed && { opacity: 0.6 },
            ]}
            onPress={() => {
              setSelected("Anime");
            }}
          >
            <Text
              style={[
                styles.buttonText,
                selected === "Anime" && styles.activeButtonText,
              ]}
            >
              Anime
            </Text>
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.buttonsRow,
              selected === "TV" && styles.activeButton,
              pressed && { opacity: 0.6 },
            ]}
            onPress={() => {
              setSelected("TV");
            }}
          >
            <Text
              style={[
                styles.buttonText,
                selected === "TV" && styles.activeButtonText,
              ]}
            >
              TV
            </Text>
          </Pressable>
        </View>

        <View style={styles.screenContainer}>
          <Text style={styles.text2}>On the big screen</Text>
          <Pressable
          /*onPress={() => {
              OnPress futuro para a próxima página(?)
            }}*/
          >
            <Text style={[styles.seeMoreButton]}>See all</Text>
          </Pressable>
        </View>

        <View style={styles.nearYouContainer}>
          <Pressable
            style={styles.nearYouButton}
            /*onPress={() => {
              OnPress futuro para aparecer outros cinemas
            }}*/
          >
            <Host matchContents>
              <Icon
                name={Icon.select({
                  ios: "star",
                  android: require("@expo/material-symbols/location_on.xml"),
                })}
                size={18}
                color="#526784"
              />
            </Host>
            <Text style={styles.nearYou}>Near you · {location}</Text>
            <Host matchContents>
              <Icon
                name={Icon.select({
                  ios: "star",
                  android: require("@expo/material-symbols/keyboard_arrow_down.xml"),
                })}
                size={18}
                color="#526784"
              />
            </Host>
          </Pressable>
        </View>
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
    paddingTop: 28,
  },
  logoContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  topBar: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  image: {
    width: 145,
    height: 35,
  },
  searchBar: {
    width: "100%",
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8EBF2",
    borderRadius: 22,
    paddingHorizontal: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: "#002b66",
  },
  text: {
    color: "#002b66",
    fontSize: 30,
    fontWeight: "bold",
    textAlign: "left",
  },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  buttonsRowContainer: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  buttonsRow: {
    height: 38,
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#002b66",
    fontSize: 14,
    fontWeight: "bold",
  },
  activeButton: {
    backgroundColor: "#0038b8",
    borderColor: "#1044bc",
  },
  activeButtonText: {
    color: "#FFFFFF",
  },
  screenContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  text2: {
    color: "#002b66",
    fontSize: 25,
    fontWeight: "bold",
  },
  seeMoreButton: {
    color: "#0038b8",
    fontWeight: "bold",
  },
  nearYouContainer: {
    width: "100%",
    alignItems: "flex-start",
  },
  nearYouButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  nearYou: {
    color: "#526784",
    fontSize: 15,
  },
});
