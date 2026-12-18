import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Which optional features the user has switched on in Settings. Read by the
// features themselves (push notifications, cinemas) and persisted so the
// choice survives restarts
interface AppPermissionsStore {
  notificationsEnabled: boolean;
  locationEnabled: boolean;
  setNotificationsEnabled: (enabled: boolean) => void;
  setLocationEnabled: (enabled: boolean) => void;
}

export const useAppPermissions = create<AppPermissionsStore>()(
  persist(
    (set) => ({
      notificationsEnabled: false,
      locationEnabled: false,
      setNotificationsEnabled: (notificationsEnabled) =>
        set({ notificationsEnabled }),
      setLocationEnabled: (locationEnabled) => set({ locationEnabled }),
    }),
    {
      name: "app-permissions",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
