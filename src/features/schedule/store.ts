import { create } from "zustand";

import type { FirestoreErrorLike } from "@/services/firebase/types";
import type { MediaItem } from "@/types/media";

import {
  addReminder,
  removeReminder,
  subscribeSchedule,
} from "./services/schedule-service";
import type { ScheduleReminder } from "./types";

export type ScheduleLoadStatus = "loading" | "ready" | "error";

// Same as the watchlist and favorites: if the first snapshot has not arrived
// after this, show the error state instead of spinning forever. The listener
// stays active, so a late snapshot still flips the store back to ready
const LOAD_TIMEOUT_MS = 10000;

interface ScheduleStore {
  reminders: ScheduleReminder[];
  /** Reminders keyed by media id, for O(1) "is this reminded?" lookups */
  byId: ReadonlyMap<string, ScheduleReminder>;
  status: ScheduleLoadStatus;
  error: FirestoreErrorLike | null;
  /** A failed write (e.g. permission denied). Kept until dismissed or a write succeeds */
  writeError: FirestoreErrorLike | null;
  /** A non-Firestore notice shown in the same banner (e.g. notifications denied) */
  hint: FirestoreErrorLike | null;
  boundUid: string | null;
  unsubscribe: (() => void) | null;
  add: (media: MediaItem, date: string | null) => Promise<void>;
  remove: (mediaId: string) => Promise<void>;
  dismissError: () => void;
  setHint: (hint: FirestoreErrorLike | null) => void;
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

// Reminders are global state shared by the Schedule tab, so they live in a
// zustand store like the watchlist and favorites. Firestore stays the source
// of truth
export const useScheduleStore = create<ScheduleStore>()((set, get) => {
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
          message: "Timed out waiting for reminders",
        },
      });
    }, LOAD_TIMEOUT_MS);
    const unsubscribe = subscribeSchedule(
      uid,
      (reminders) => {
        clearLoadTimer();
        // Soonest release first. Reminders without a date sort last
        reminders.sort((a, b) => {
          if (a.date === b.date) {
            return (b.addedAt?.getTime() ?? 0) - (a.addedAt?.getTime() ?? 0);
          }
          if (a.date === null) return 1;
          if (b.date === null) return -1;
          return a.date.localeCompare(b.date);
        });
        set({
          reminders,
          byId: new Map(reminders.map((reminder) => [reminder.id, reminder])),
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
    reminders: [],
    byId: new Map(),
    status: "loading",
    error: null,
    writeError: null,
    hint: null,
    boundUid: null,
    unsubscribe: null,
    add: (media, date) => runWrite((uid) => addReminder(uid, media, date)),
    remove: (mediaId) => runWrite((uid) => removeReminder(uid, mediaId)),
    dismissError: () => set({ writeError: null, hint: null }),
    setHint: (hint) => set({ hint }),
    bindUser: (uid) => {
      const { boundUid, unsubscribe } = get();
      if (boundUid === uid) {
        // Both null (signed out from the start): don't stay stuck in "loading"
        if (uid === null) {
          clearLoadTimer();
          set({ reminders: [], byId: new Map(), status: "ready", error: null });
        }
        return;
      }
      unsubscribe?.();
      clearLoadTimer();
      if (!uid) {
        set({
          boundUid: null,
          unsubscribe: null,
          reminders: [],
          byId: new Map(),
          status: "ready",
          error: null,
          writeError: null,
          hint: null,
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
      set({ status: "loading", error: null, writeError: null, hint: null });
      subscribe(boundUid);
    },
  };
});
