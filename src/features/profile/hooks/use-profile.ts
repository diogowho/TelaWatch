import { useCallback, useMemo, useState } from "react";
import { useRouter } from "expo-router";

import { useAuth } from "@/features/auth";
import { useFavoritesStore } from "@/features/favorites";
import { useWatchlistStore } from "@/features/watchlist";

import { useProfileDoc } from "./use-profile-doc";

export interface ProfileStats {
  watched: number;
  watchlist: number;
  favorites: number;
}

// The profile tab is gated, so `user` is normally set
// The signed-out fallback is only ever visible behind the auth sheet
export function useProfile() {
  const { user } = useAuth();
  const router = useRouter();
  const { bio } = useProfileDoc();
  const favoriteEntries = useFavoritesStore((state) => state.entries);
  const watchlistEntries = useWatchlistStore((state) => state.entries);
  const removeFavorite = useFavoritesStore((state) => state.remove);
  const favoritesError = useFavoritesStore((state) => state.writeError);
  const dismissFavoritesError = useFavoritesStore(
    (state) => state.dismissError,
  );
  const [editingFavorites, setEditingFavorites] = useState(false);

  // Derive a handle from the email local part
  const handle = user?.email ? `@${user.email.split("@")[0]}` : "";

  // Real counts from the Firestore-backed stores, no mock numbers
  const stats = useMemo<ProfileStats>(
    () => ({
      watched: watchlistEntries.filter((entry) => entry.status === "watched")
        .length,
      watchlist: watchlistEntries.length,
      favorites: favoriteEntries.length,
    }),
    [watchlistEntries, favoriteEntries],
  );

  const favorites = useMemo(
    () => favoriteEntries.map((entry) => entry.media),
    [favoriteEntries],
  );

  const openSettings = useCallback(() => {
    router.push("/settings");
  }, [router]);

  const toggleEditFavorites = useCallback(() => {
    setEditingFavorites((editing) => !editing);
  }, []);

  const removeFavoriteById = useCallback(
    (id: string) => {
      void removeFavorite(id);
    },
    [removeFavorite],
  );

  return {
    user,
    handle,
    bio,
    stats,
    favorites,
    editingFavorites,
    toggleEditFavorites,
    removeFavorite: removeFavoriteById,
    favoritesError,
    dismissFavoritesError,
    openSettings,
  };
}
