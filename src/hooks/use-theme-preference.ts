import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ThemePreference = "system" | "light" | "dark";

interface ThemePreferenceStore {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

// Theme is global state shared by every feature
// Persisted so the choice survives restarts
export const useThemePreference = create<ThemePreferenceStore>()(
  persist(
    (set) => ({
      preference: "system",
      setPreference: (preference) => set({ preference }),
    }),
    {
      name: "theme-preference",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
