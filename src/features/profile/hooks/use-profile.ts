import { useCallback, useState } from "react";
import { useRouter } from "expo-router";

import { useAuth } from "@/features/auth";

import { mockBio, mockFavorites, mockStats } from "../data/profile";

// The profile tab is gated, so `user` is normally set
// The signed-out fallback is only ever visible behind the auth sheet
export function useProfile() {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [favorites, setFavorites] = useState(mockFavorites);
  const [editingFavorites, setEditingFavorites] = useState(false);

  // Derive a handle from the email local part
  // TODO: Store handle in Firebase
  const handle = user?.email ? `@${user.email.split("@")[0]}` : "";

  const openSettings = useCallback(() => {
    router.push("/settings");
  }, [router]);

  const handleSignOut = useCallback(() => {
    void signOut();
  }, [signOut]);

  const toggleEditFavorites = useCallback(() => {
    setEditingFavorites((editing) => !editing);
  }, []);

  const removeFavorite = useCallback((id: string) => {
    setFavorites((list) => list.filter((item) => item.id !== id));
  }, []);

  return {
    user,
    handle,
    bio: mockBio,
    stats: mockStats,
    favorites,
    editingFavorites,
    toggleEditFavorites,
    removeFavorite,
    openSettings,
    signOut: handleSignOut,
  };
}
