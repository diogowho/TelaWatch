import { useCallback, useState } from "react";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Crypto from "expo-crypto";
import { OAuthProvider, signInWithCredential } from "firebase/auth";

import type { TranslationKey } from "@/i18n";
import { auth } from "@/services/firebase";

import { authErrorKey } from "../utils/auth-errors";

// Sign in with Apple, then the identity token is exchanged for a Firebase
// session, same as the Google flow. Firebase needs the raw nonce next to the
// hashed one that Apple received, so both are made here
export function useAppleSignIn() {
  const [errorKey, setErrorKey] = useState<TranslationKey | null>(null);

  const signInWithApple = useCallback(async () => {
    setErrorKey(null);
    try {
      const rawNonce = Crypto.randomUUID();
      const hashedNonce = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        rawNonce,
      );
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
        nonce: hashedNonce,
      });
      if (!credential.identityToken) {
        setErrorKey("auth.errors.generic");
        return;
      }
      const appleProvider = new OAuthProvider("apple.com");
      await signInWithCredential(
        auth,
        appleProvider.credential({
          idToken: credential.identityToken,
          rawNonce,
        }),
      );
    } catch (error: unknown) {
      // this is not an error lul
      const code = (error as { code?: string } | undefined)?.code ?? "";
      if (code === "ERR_REQUEST_CANCELED" || code === "auth/cancelled") return;
      setErrorKey(authErrorKey(error));
    }
  }, []);

  return { signInWithApple, errorKey };
}
