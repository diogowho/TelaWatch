import { useEffect } from "react";

import { useAuth } from "@/features/auth";

import { useFavoritesStore } from "../store";

// Keeps the favorites store subscribed to the signed-in user's Firestore
// collection. Mounted once at the root and renders nothing
export function FavoritesSync() {
  const { user } = useAuth();
  const bindUser = useFavoritesStore((state) => state.bindUser);
  const uid = user?.uid ?? null;

  useEffect(() => {
    bindUser(uid);
  }, [uid, bindUser]);

  return null;
}
