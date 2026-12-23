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

import type { ScheduleReminder } from "../types";

// One document per reminder under users/{uid}/schedule/{mediaId}
const reminderDocSchema = z.object({
  media: storedMediaSchema,
  date: z.string().nullable(),
  addedAt: timestampSchema,
});

const scheduleCollection = (uid: string) =>
  collection(db, "users", uid, "schedule");

const reminderDoc = (uid: string, mediaId: string) =>
  doc(db, "users", uid, "schedule", mediaId);

// Live subscription. Firestore documents are external data, so each one is
// validated with Zod before it reaches the UI
export function subscribeSchedule(
  uid: string,
  onNext: (reminders: ScheduleReminder[]) => void,
  onError: (error: FirestoreError) => void,
): Unsubscribe {
  return onSnapshot(
    scheduleCollection(uid),
    (snapshot) => {
      const reminders: ScheduleReminder[] = [];
      for (const document of snapshot.docs) {
        const parsed = reminderDocSchema.safeParse(document.data());
        if (parsed.success) {
          reminders.push({ id: document.id, ...parsed.data });
        }
      }
      onNext(reminders);
    },
    onError,
  );
}

export async function addReminder(
  uid: string,
  media: MediaItem,
  date: string | null,
): Promise<void> {
  await setDoc(reminderDoc(uid, media.id), {
    media,
    date,
    addedAt: serverTimestamp(),
  });
}

export async function removeReminder(
  uid: string,
  mediaId: string,
): Promise<void> {
  await deleteDoc(reminderDoc(uid, mediaId));
}
