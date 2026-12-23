import { Platform, useWindowDimensions } from "react-native";

// Phones should always fill the screen edge to edge, so a max content width
// only makes sense on iPads and on wide windows like landscape or folded screens
export function useContentMaxWidth(cap: number): number | undefined {
  const { width } = useWindowDimensions();
  // Platform only exposes isPad on the iOS variant
  const isPad = Platform.OS === "ios" && Platform.isPad;
  if (isPad) return cap;
  return width >= 900 ? cap : undefined;
}
