import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth";

import { subscribeProfile, type ProfileDoc } from "../services/profile-service";

const EMPTY_PROFILE: ProfileDoc = {
  displayName: "",
  handle: "",
  bio: "",
  updatedAt: null,
};

// Subscribes to the user's profile document (users/{uid}). Only the profile
// and settings screens need it, so it stays local hook state instead of a
// global store
export function useProfileDoc(): { profile: ProfileDoc; loaded: boolean } {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  // Tagged with the uid so a stale snapshot from a previous user never shows
  const [state, setState] = useState<{
    uid: string;
    profile: ProfileDoc;
  } | null>(null);

  useEffect(() => {
    if (!uid) return;
    // A failed read just shows the empty profile
    return subscribeProfile(
      uid,
      (profile) => setState({ uid, profile }),
      () => setState({ uid, profile: EMPTY_PROFILE }),
    );
  }, [uid]);

  const loaded = state?.uid === uid;
  return { profile: loaded ? state.profile : EMPTY_PROFILE, loaded };
}
