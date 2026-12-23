import { useEffect } from "react";

import { useAuth } from "@/features/auth";

import { useWatchlistStore } from "../store";

// Keeps the watchlist store subscribed to the signed-in user's Firestore
// collection. Mounted once at the root and renders nothing
export function WatchlistSync() {
  const { user } = useAuth();
  const bindUser = useWatchlistStore((state) => state.bindUser);
  const uid = user?.uid ?? null;

  useEffect(() => {
    bindUser(uid);
  }, [uid, bindUser]);

  return null;
}
