import type { ReactNode } from "react";
import { useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";

import { useAuth } from "../hooks/use-auth";
import {
  clearGateDismissedByGesture,
  wasGateDismissedByGesture,
} from "../gate-state";

// Wraps the content of gated tabs. When a signed-out user enters one, the
// focus effect presents the sign-in sheet route. If they swiped the sheet
// away, they go Home instead, so the sheet never presents twice in a row
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, initializing } = useAuth();

  useFocusEffect(
    useCallback(() => {
      // Don't prompt while the stored session is still being restored
      if (initializing || user) return;

      if (wasGateDismissedByGesture()) {
        clearGateDismissedByGesture();
        router.navigate("/home");
      } else {
        router.navigate("/auth/gate");
      }
    }, [user, initializing, router]),
  );

  return <>{children}</>;
}
