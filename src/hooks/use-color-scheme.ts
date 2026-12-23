import { useColorScheme as useSystemColorScheme } from "react-native";

import { useThemePreference } from "./use-theme-preference";

// The in-app override from Settings wins over the OS setting
export function useColorScheme() {
  const preference = useThemePreference((state) => state.preference);
  const system = useSystemColorScheme();
  return preference === "system" ? system : preference;
}
