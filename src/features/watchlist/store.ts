import { create } from "zustand";

import type { MediaItem } from "@/types/media";

import {
  addToWatchlist,
  removeFromWatchlist,
  setWatchStatus,
  subscribeWatchlist,
} from "./services/watchlist-service";
import type { WatchStatus, WatchlistEntry } from "./types";

export type WatchlistLoadStatus = "loading" | "ready" | "error";

// Minimal shape of a Firestore error. The SDK's FirestoreError class has a
// private constructor, so the store uses this shape and can also fabricate
// its own error for the load timeout
export interface WatchlistError {
  code: string;
  message: string;
}

// If the first snapshot has not arrived after this, the screen stops spinning
// and shows the error state instead. The listener stays active, so a late
// snapshot still flips the store back to ready
const LOAD_TIMEOUT_MS = 10000;

interface WatchlistStore {
  entries: WatchlistEntry[];
  /** Entries keyed by media id, for O(1) "is this in the watchlist?" lookups */
  byId: ReadonlyMap<string, WatchlistEntry>;
  status: WatchlistLoadStatus;
  /** Load failure (no first snapshot / listen rejected) */
  error: WatchlistError | null;
  /** A failed write (e.g. permission denied). Kept until dismissed or a write succeeds */
  writeError: WatchlistError | null;
  /** Auth uid the store is currently subscribed to, null when signed out */
  boundUid: string | null;
  unsubscribe: (() => void) | null;
  add: (media: MediaItem, status?: WatchStatus) => Promise<void>;
  setStatus: (mediaId: string, status: WatchStatus) => Promise<void>;
  remove: (mediaId: string) => Promise<void>;
  dismissError: () => void;
  /** (Re)subscribe for the given auth user; null clears the store */
  bindUser: (uid: string | null) => void;
  retry: () => void;
}

function asError(error: unknown): WatchlistError {
  if (error && typeof error === "object" && "code" in error) {
    const { code, message } = error as { code: string; message: string };
    return { code, message };
  }
  return {
    code: "unknown",
    message: error instanceof Error ? error.message : "Unknown error",
  };
}

// The watchlist is global state shared by Home (add button), the Watchlist
// tab and Profile stats, so it lives in a zustand store. Firestore stays the
// source of truth: writes go there and the snapshot writes back into the store
export const useWatchlistStore = create<WatchlistStore>()((set, get) => {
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
          message: "Timed out waiting for the watchlist",
        },
      });
    }, LOAD_TIMEOUT_MS);
    const unsubscribe = subscribeWatchlist(
      uid,
      (entries) => {
        clearLoadTimer();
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
      (error) => {
        clearLoadTimer();
        set({ status: "error", error });
      },
    );
    set({ unsubscribe });
  };

  // Write actions report failures through writeError instead of throwing, so
  // callers can fire-and-forget. A rejected write also drops the local pending
  // entry from the next snapshot, which is why the UI must say something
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
    add: (media, status = "watching") =>
      runWrite((uid) => addToWatchlist(uid, media, status)),
    setStatus: (mediaId, status) =>
      runWrite((uid) => setWatchStatus(uid, mediaId, status)),
    remove: (mediaId) => runWrite((uid) => removeFromWatchlist(uid, mediaId)),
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
