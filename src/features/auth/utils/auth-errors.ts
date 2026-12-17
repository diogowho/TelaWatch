import type { FirebaseError } from "firebase/app";

import type { TranslationKey } from "@/i18n";

// Maps Firebase error codes the Google sign-in flow can produce to
// translation keys
// anything unexpected gets a generic message
export function authErrorKey(error: unknown): TranslationKey {
  const code = (error as FirebaseError | undefined)?.code ?? "";
  switch (code) {
    case "auth/operation-not-allowed":
      return "auth.errors.googleDisabled";
    case "auth/invalid-api-key":
    case "auth/api-key-not-valid":
      return "auth.errors.notConfigured";
    case "auth/network-request-failed":
      return "auth.errors.network";
    default:
      return "auth.errors.generic";
  }
}
