import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { GoogleAuthProvider, signInWithCredential } from "firebase/auth";
import { useCallback, useState } from "react";

import type { TranslationKey } from "@/i18n";
import { auth } from "@/services/firebase";

import { authErrorKey } from "../utils/auth-errors";

GoogleSignin.configure({
  // iOS OAuth client
  iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? "",
  // Web OAuth client (the audience Firebase validates the ID token against)
  webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? "",
});

// Native Google Sign-In, then the ID token is
// exchanged for a Firebase session > the user state itself arrives through
// AuthProvider's listener
export function useGoogleSignIn() {
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);

  const signInWithGoogle = useCallback(async () => {
    setErrorKey(null);
    try {
      await GoogleSignin.hasPlayServices();
      const response = await GoogleSignin.signIn();
      // Account sheet closed by user
      if (response.type !== "success") return;
      const idToken = response.data.idToken;
      if (!idToken) {
        setErrorKey("auth.errors.generic");
        return;
      }
      await signInWithCredential(auth, GoogleAuthProvider.credential(idToken));
    } catch (error: unknown) {
      setErrorKey(authErrorKey(error));
    }
  }, []);

  return { signInWithGoogle, errorKey };
}
