import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
  type Auth,
} from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  type Firestore,
} from "firebase/firestore";

// EXPO_PUBLIC_* environment variables are inlined by Expo at build time
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? "",
};

// Fast Refresh re-runs this module, so reuse the existing app instead of
// initializing a second one (which would throw)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// The signed-in session is kept in AsyncStorage so it (should) survives app restarts
let auth: Auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  // Already initialized by a previous run of this module (Fast Refresh)
  auth = getAuth(app);
}

// React Native's fetch cannot stream request bodies, which breaks Firestore's
// default WebChannel transport ("Could not reach Cloud Firestore backend"),
// so force the long-polling transport
let db: Firestore;
try {
  db = initializeFirestore(app, { experimentalForceLongPolling: true });
} catch {
  // Already initialized by a previous run of this module
  db = getFirestore(app);
}

export { auth, db };
