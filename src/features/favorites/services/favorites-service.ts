import { z } from "zod";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  type FirestoreError,
  type Unsubscribe,
} from "firebase/firestore";

import { db } from "@/services/firebase";
import {
  storedMediaSchema,
  timestampSchema,
} from "@/services/firebase/schemas";
import type { MediaItem } from "@/types/media";

import type { FavoriteEntry } from "../types";

// One document per favorite under users/{uid}/favorites/{mediaId}
const favoriteDocSchema = z.object({
  media: storedMediaSchema,
  addedAt: timestampSchema,
});

const favoritesCollection = (uid: string) =>
  collection(db, "users", uid, "favorites");

const favoriteDoc = (uid: string, mediaId: string) =>
  doc(db, "users", uid, "favorites", mediaId);

// Live subscription. Firestore documents are external data, so each one is
// validated with Zod before it reaches the UI
export function subscribeFavorites(
  uid: string,
  onNext: (entries: FavoriteEntry[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe {
  return onSnapshot(
    favoritesCollection(uid),
    (snapshot) => {
      const entries: FavoriteEntry[] = [];
      for (const document of snapshot.docs) {
        const parsed = favoriteDocSchema.safeParse(document.data());
        if (parsed.success) {
          entries.push({ id: document.id, ...parsed.data });
        }
      }
      onNext(entries);
    },
    onError,
  );
}

export async function addFavorite(
  uid: string,
  media: MediaItem,
): Promise<void> {
  await setDoc(favoriteDoc(uid, media.id), {
    media,
    addedAt: serverTimestamp(),
  });
}

export async function removeFavorite(
  uid: string,
  mediaId: string,
): Promise<void> {
  await deleteDoc(favoriteDoc(uid, mediaId));
}
