import { create } from "zustand";
import type { FirestoreError } from "firebase/firestore";

import type { MediaItem } from "@/types/media";

import {
  addToWatchlist,
  removeFromWatchlist,
  setWatchStatus,
  subscribeWatchlist,
} from "./services/watchlist-service";
import type { WatchStatus, WatchlistEntry } from "./types";

export type WatchlistLoadStatus = "loading" | "ready" | "error";

interface WatchlistStore {
  entries: WatchlistEntry[];
  /** Entries keyed by media id, for O(1) "is this in the watchlist?" lookups */
  byId: ReadonlyMap<string, WatchlistEntry>;
  status: WatchlistLoadStatus;
  error: FirestoreError | null;
  /** Auth uid the store is currently subscribed to, null when signed out */
  boundUid: string | null;
  unsubscribe: (() => void) | null;
  add: (media: MediaItem, status?: WatchStatus) => Promise<void>;
  setStatus: (mediaId: string, status: WatchStatus) => Promise<void>;
  remove: (mediaId: string) => Promise<void>;
  /** (Re)subscribe for the given auth user; null clears the store */
  bindUser: (uid: string | null) => void;
  retry: () => void;
}

// The watchlist is global state shared by Home (add button), the Watchlist
// tab and Profile stats, so it lives in a zustand store. Firestore stays the
// source of truth: writes go there and the snapshot writes back into the store
export const useWatchlistStore = create<WatchlistStore>()((set, get) => {
  const subscribe = (uid: string) => {
    const unsubscribe = subscribeWatchlist(
      uid,
      (entries) => {
        // Newest activity first. Entries whose timestamps have not resolved
        // from the server yet sort last
        entries.sort(
          (a, b) =>
            (b.updatedAt?.getTime() ?? 0) - (a.updatedAt?.getTime() ?? 0),
        );
        set({
          entries,
          byId: new Map(entries.map((entry) => [entry.id, entry])),
          status: "ready",
          error: null,
        });
      },
      (error) => set({ status: "error", error }),
    );
    set({ unsubscribe });
  };

  return {
    entries: [],
    byId: new Map(),
    status: "loading",
    error: null,
    boundUid: null,
    unsubscribe: null,
    add: async (media, status = "watching") => {
      const { boundUid } = get();
      if (!boundUid) return;
      await addToWatchlist(boundUid, media, status);
    },
    setStatus: async (mediaId, status) => {
      const { boundUid } = get();
      if (!boundUid) return;
      await setWatchStatus(boundUid, mediaId, status);
    },
    remove: async (mediaId) => {
      const { boundUid } = get();
      if (!boundUid) return;
      await removeFromWatchlist(boundUid, mediaId);
    },
    bindUser: (uid) => {
      const { boundUid, unsubscribe } = get();
      if (boundUid === uid) {
        // Both null (signed out from the start): don't stay stuck in "loading"
        if (uid === null) {
          set({ entries: [], byId: new Map(), status: "ready", error: null });
        }
        return;
      }
      unsubscribe?.();
      if (!uid) {
        set({
          boundUid: null,
          unsubscribe: null,
          entries: [],
          byId: new Map(),
          status: "ready",
          error: null,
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
      set({ status: "loading", error: null });
      subscribe(boundUid);
    },
  };
});
