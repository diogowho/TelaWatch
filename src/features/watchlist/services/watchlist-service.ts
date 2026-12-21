import { z } from "zod";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type FirestoreError,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/services/firebase";
import type { MediaItem } from "@/types/media";

import type { WatchStatus, WatchlistEntry } from "../types";

// Firestore Timestamps expose seconds/nanoseconds. serverTimestamp() fields
// come back as null in local snapshots until the server resolves them
const timestampSchema = z
  .object({ seconds: z.number(), nanoseconds: z.number() })
  .nullable()
  .transform((value) =>
    value ? new Date(value.seconds * 1000 + value.nanoseconds / 1e6) : null,
  );

const mediaSchema = z.object({
  id: z.string(),
  type: z.enum(["movie", "tv"]),
  title: z.string(),
  year: z.number(),
  genre: z.string(),
  rating: z.number(),
  posterUrl: z.string().nullable(),
  backdropUrl: z.string().nullable(),
  posterColor: z.string(),
});

// One document per watchlist entry under users/{uid}/watchlist/{mediaId}
const watchlistDocSchema = z.object({
  media: mediaSchema,
  status: z.enum(["watching", "watched"]),
  addedAt: timestampSchema,
  updatedAt: timestampSchema,
  watchedAt: timestampSchema,
});

const watchlistCollection = (uid: string) =>
  collection(db, "users", uid, "watchlist");

const entryDoc = (uid: string, mediaId: string) =>
  doc(db, "users", uid, "watchlist", mediaId);

// Live subscription to the user's watchlist. Firestore documents are external
// data, so each one is validated with Zod before it reaches the UI
export function subscribeWatchlist(
  uid: string,
  onNext: (entries: WatchlistEntry[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe {
  return onSnapshot(
    watchlistCollection(uid),
    (snapshot) => {
      const entries: WatchlistEntry[] = [];
      for (const document of snapshot.docs) {
        const parsed = watchlistDocSchema.safeParse(document.data());
        if (parsed.success) {
          entries.push({ id: document.id, ...parsed.data });
        }
      }
      onNext(entries);
    },
    onError,
  );
}

export async function addToWatchlist(
  uid: string,
  media: MediaItem,
  status: WatchStatus,
): Promise<void> {
  // merge keeps the original addedAt when the entry already exists
  await setDoc(
    entryDoc(uid, media.id),
    {
      media,
      status,
      addedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      watchedAt: status === "watched" ? serverTimestamp() : null,
    },
    { merge: true },
  );
}

export async function setWatchStatus(
  uid: string,
  mediaId: string,
  status: WatchStatus,
): Promise<void> {
  await updateDoc(entryDoc(uid, mediaId), {
    status,
    updatedAt: serverTimestamp(),
    watchedAt: status === "watched" ? serverTimestamp() : null,
  });
}

export async function removeFromWatchlist(
  uid: string,
  mediaId: string,
): Promise<void> {
  await deleteDoc(entryDoc(uid, mediaId));
}
