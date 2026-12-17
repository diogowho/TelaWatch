import "firebase/auth";

// getReactNativePersistence only exists in the react-native build of Firebase Auth
// The "firebase/auth" types (resolved for the web) don't declare it,
// so its signature is copied here from @firebase/auth's RN entry
declare module "firebase/auth" {
  export function getReactNativePersistence(
    storage: import("@react-native-async-storage/async-storage").AsyncStorageStatic,
  ): Persistence;
}
