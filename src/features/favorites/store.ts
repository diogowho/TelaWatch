import { create } from "zustand";

import type { FirestoreErrorLike } from "@/services/firebase/types";
import type { MediaItem } from "@/types/media";

import {
  addFavorite,
  removeFavorite,
  subscribeFavorites,
} from "./services/favorites-service";
import type { FavoriteEntry } from "./types";

export type FavoritesLoadStatus = "loading" | "ready" | "error";

// Same as the watchlist: if the first snapshot has not arrived after this,
// show the error state instead of spinning forever. The listener stays
// active, so a late snapshot still flips the store back to ready
const LOAD_TIMEOUT_MS = 10000;

interface FavoritesStore {
  entries: FavoriteEntry[];
  /** Entries keyed by media id, for O(1) "is this a favorite?" lookups */
  byId: ReadonlyMap<string, FavoriteEntry>;
  status: FavoritesLoadStatus;
  error: FirestoreErrorLike | null;
  /** A failed write (e.g. permission denied). Kept until dismissed or a write succeeds */
  writeError: FirestoreErrorLike | null;
  boundUid: string | null;
  unsubscribe: (() => void) | null;
  add: (media: MediaItem) => Promise<void>;
  remove: (mediaId: string) => Promise<void>;
  dismissError: () => void;
  /** (Re)subscribe for the given auth user, null clears the store */
  bindUser: (uid: string | null) => void;
  retry: () => void;
}

function asError(error: unknown): FirestoreErrorLike {
  if (error && typeof error === "object" && "code" in error) {
    const { code, message } = error as { code: string; message: string };
    return { code, message };
  }
  return {
    code: "unknown",
    message: error instanceof Error ? error.message : "Unknown error",
  };
}

// Favorites are global state shared by the Home and Watchlist cards (heart
// toggle) and the Profile screen, so they live in a zustand store like the
// watchlist. Firestore stays the source of truth
export const useFavoritesStore = create<FavoritesStore>()((set, get) => {
  let loadTimer: ReturnType<typeof setTimeout> | null = null;

  const clearLoadTimer = () => {
    if (loadTimer !== null) clearTimeout(loadTimer);
    loadTimer = null;
  };

  const subscribe = (uid: string) => {
    clearLoadTimer();
    loadTimer = setTimeout(() => {
      set({
        status: "error",
        error: {
          code: "unavailable",
          message: "Timed out waiting for favorites",
        },
      });
    }, LOAD_TIMEOUT_MS);
    const unsubscribe = subscribeFavorites(
      uid,
      (entries) => {
        clearLoadTimer();
        // Newest first. Entries whose timestamps have not resolved from the
        // server yet sort last
        entries.sort(
          (a, b) => (b.addedAt?.getTime() ?? 0) - (a.addedAt?.getTime() ?? 0),
        );
        set({
          entries,
          byId: new Map(entries.map((entry) => [entry.id, entry])),
          status: "ready",
          error: null,
        });
      },
      (error) => {
        clearLoadTimer();
        set({ status: "error", error });
      },
    );
    set({ unsubscribe });
  };

  // Writes report failures through writeError instead of throwing, so
  // callers can fire-and-forget
  const runWrite = async (write: (uid: string) => Promise<void>) => {
    const { boundUid } = get();
    if (!boundUid) return;
    try {
      await write(boundUid);
      set({ writeError: null });
    } catch (error) {
      set({ writeError: asError(error) });
    }
  };

  return {
    entries: [],
    byId: new Map(),
    status: "loading",
    error: null,
    writeError: null,
    boundUid: null,
    unsubscribe: null,
    add: (media) => runWrite((uid) => addFavorite(uid, media)),
    remove: (mediaId) => runWrite((uid) => removeFavorite(uid, mediaId)),
    dismissError: () => set({ writeError: null }),
    bindUser: (uid) => {
      const { boundUid, unsubscribe } = get();
      if (boundUid === uid) {
        // Both null (signed out from the start): don't stay stuck in "loading"
        if (uid === null) {
          clearLoadTimer();
          set({ entries: [], byId: new Map(), status: "ready", error: null });
        }
        return;
      }
      unsubscribe?.();
      clearLoadTimer();
      if (!uid) {
        set({
          boundUid: null,
          unsubscribe: null,
          entries: [],
          byId: new Map(),
          status: "ready",
          error: null,
          writeError: null,
        });
        return;
      }
      set({ boundUid: uid, status: "loading", error: null });
      subscribe(uid);
    },
    retry: () => {
      const { boundUid, unsubscribe } = get();
      if (!boundUid) return;
      unsubscribe?.();
      clearLoadTimer();
      set({ status: "loading", error: null, writeError: null });
      subscribe(boundUid);
    },
  };
});
