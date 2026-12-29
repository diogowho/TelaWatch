import { useEffect, useState } from "react";
import { Animated, StyleSheet, View } from "react-native";

export function SixSevenOverlay() {
  const [anim] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(anim, {
        toValue: 1,
        duration: 2000,
        useNativeDriver: false,
      }),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);

  // bery cool colours
  const rainbow = [
    "#ff0000",
    "#ff9500",
    "#ffcc00",
    "#34c759",
    "#007aff",
    "#af52de",
    "#ff0000",
  ];
  const colorRange = [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1];
  const sixColor = anim.interpolate({
    inputRange: colorRange,
    outputRange: rainbow,
  });
  const sevenColor = anim.interpolate({
    inputRange: colorRange,
    outputRange: [...rainbow.slice(3, 6), ...rainbow.slice(0, 4)],
  });

  // the digits bob in opposite phases, like the hands in the 6-7 dance
  const sixY = anim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, -24, 0, 24, 0],
  });
  const sevenY = anim.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 24, 0, -24, 0],
  });

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.Text
        style={[
          styles.digit,
          { color: sixColor, transform: [{ translateY: sixY }] },
        ]}
      >
        6
      </Animated.Text>
      <Animated.Text
        style={[
          styles.digit,
          { color: sevenColor, transform: [{ translateY: sevenY }] },
        ]}
      >
        7
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  digit: {
    fontSize: 150,
    fontWeight: "bold",
  },
});
